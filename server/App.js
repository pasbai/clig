import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import OpenAI from "openai";
import { body, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs'; 
import jwt from 'jsonwebtoken';
import User from './models/User.js'; 
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import { generateToken, verifyResetToken, generateResetToken, saveResetToken } from './utils/tokenGenerator.js';
import coverLetterRoute from './routes/coverLetterRoute.js';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes'; // Adjust the path as necessary
import { sendEmail } from './utils/emailUtil';

app.use('/api', authRoutes);

// Define __dirname for ES Module environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Create Express app
const app = express();

app.use(helmet());
app.use(express.json());
app.use('/api', coverLetterRoute);

app.set('trust proxy', false);

app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '5mb', parameterLimit: 50000 }));
app.use(cookieParser());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/build')));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10
});
app.use(limiter);

const openai = new OpenAI({
  organization: 'org-bVifScotck21TdeDNAVdsIb1',
  apiKey: process.env.OPENAI_API_KEY
});

// MongoDB connection
const connectToMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};

connectToMongoDB();

// Email sending logic
const sendEmail = async (to, subject, htmlBody) => {
  const params = {
    Source: 'contact@clig.ai', // Ensure this email address is verified in Amazon SES
    Destination: { ToAddresses: [to] }, // Array of email addresses to which you want to send the email
    Message: {
      Subject: { Data: subject },
      Body: { Html: { Data: htmlBody } }, // For HTML emails
    },
  };

  const command = new SendEmailCommand(params);

  try {
    const data = await sesClient.send(command);
    console.log("Email sent:", data);
  } catch (error) {
    console.error("Error sending email:", error);
    throw error; // Re-throw the error if you want calling functions to handle it
  }
};

// Session Verification Endpoint
app.get('/auth/verify', async (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ isLoggedIn: false, message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id); // Ensure the property matches how userId is stored in the token
    if (!user) {
      return res.status(404).json({ isLoggedIn: false, message: "User not found" });
    }
    // Successful verification; include user's email in the response
    return res.json({ isLoggedIn: true, userId: user._id, email: user.email });
  } catch (err) {
    console.error('Error verifying token:', err);
    return res.status(500).json({ isLoggedIn: false, message: "Internal server error during verification" });
  }
});

// User Registration
app.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 12);
    const emailVerificationToken = crypto.randomBytes(20).toString('hex');
    const emailVerificationTokenExpires = new Date(Date.now() + 3600000); // 1 hour from now

    user = new User({
      email,
      password: hashedPassword,
      emailVerificationToken,
      emailVerificationTokenExpires,
    });
    
    await user.save();

    const verificationLink = `https://clig.ai/verify-email?token=${emailVerificationToken}`;
    await sendEmail(
      user.email,
      'Verify your email',
      `<p>Please click this link to verify your email: <a href="${verificationLink}">Verify Email</a></p>`
    );

    const payload = { userId: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error in registration process' }); // Simplified and corrected error response
  }
});

// User Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) {
      // Generic error message for both user not found and password mismatch
      return res.status(401).json({ message: 'Invalid login credentials' });
    }
    const payload = { userId: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
    
    // Set token in HttpOnly cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // Send a single response
    res.status(200).json({ message: 'Authentication successful', token: token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'An error occurred during the login process' });
  }
});

// Verify Email
app.get('/verify-email', async (req, res) => {
  const { token } = req.query;

  try {
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token.' });
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Your email has been verified.' });
  } catch (error) {
    console.error(error);
    res.status(500).send('An error occurred.');
  }
});

// Request Password Reset
app.post('/api/request-password-reset', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (user) {
    const resetToken = generateResetToken(); // Implement this function to generate a secure token
    // Save the token in your database, associated with the user, with an expiration
    await generateToken(user.id, resetToken);
    const resetUrl = `https://clig.ai/reset-password?token=${resetToken}`;
    await sendEmail(email, 'Password Reset', `Please click on the following link to reset your password: ${resetUrl}`);
  }
  // Always return the same message to avoid user enumeration
  res.json({ message: 'If an account with that email exists, a password reset link will be sent.' });
});

// Reset Password
app.post('/api/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  const userId = await verifyResetToken(token); // Implement to check if the token is valid and return the user ID
  if (userId) {
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await User.findByIdAndUpdate(userId, { password: hashedPassword });
    // Optionally, invalidate the token after use
    res.json({ message: 'Your password has been updated.' });
  } else {
    res.status(400).json({ message: 'Invalid or expired token.' });
  }
});

// openai setup

// Endpoint to generate a cover letter
app.post('/generate-cover-letter', [
  // Validate that cvText and jobDesc are not empty
  body('cvText').not().isEmpty().withMessage('CV text is required.'),
  body('jobDesc').not().isEmpty().withMessage('Job description is required.')
], async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // If there are errors, return them to the client
    return res.status(400).json({ errors: errors.array() });
  }

  // Extract validated input
  const { cvText, jobDesc } = req.body;

  // Attempt to generate the cover letter
  try {
    const coverLetter = await generateLetter(cvText, jobDesc);
    res.json({ coverLetter });
  } catch (error) {
    console.error('Error generating letter with OpenAI:', error);
    res.status(500).send('An error occurred while generating the cover letter.');
  }
});

// Function to generate the cover letter using OpenAI
async function generateLetter(cvText, jobDesc) {
  const prompt = createPrompt(cvText, jobDesc);

  try {
    const response = await openai.createCompletion({
      model: "gpt-3.5-turbo-0125", // Adjust according to the available and suitable model
      prompt,
      max_tokens: 1024, // Adjust as needed
      temperature: 0.7, // Adjust for creativity level
    });

    return response.data.choices[0].text.trim();
  } catch (error) {
    console.error('Error generating letter with OpenAI:', error);
    throw new Error('Failed to generate letter.');
  }
}

// Function to craft the prompt for generating the cover letter
function createPrompt(cvText, jobDesc) {
  return `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
  The cover letter should be written in a business professional tone, and should be around 35 words, 
  structured according to the AIDA principle with 4 paragraphs: (1. Attention, 2. Interest, 3. Desire, and 4. Action.) You should only output the whole cover letter, you don't have to name each paragraph such as "1. Attention" and continue, skip the title and just write the content. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue. Attention: take mission, vision or keywords from the ${jobDesc} and connect it logically to my ${cvText}. Avoid generic phrases and aim for a personalized and compelling narrative. The output language of the cover letter should be the same as the ${jobDesc}.`;
}

// Serving static files from the React build directory
app.use(express.static(path.join(__dirname, '../client/build')));

// All other GET requests not handled before will return the React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unexpected error:', err);
  res.status(500).send('Internal Server Error');
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Running on port ${port}`);
  console.log(`Access the API at ${process.env.REACT_APP_BACKEND_URL}`);
});
