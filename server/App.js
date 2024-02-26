import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';

dotenv.config();

const app = express();
app.use(cors());

// Increase the body size limit
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));

// Apply rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50 // limit each IP to 50 requests per windowMs
});

app.use(cors());
app.use(limiter);

const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get('/', (req, res) => {
  res.send('Hello from the server!');
});

app.post('/generate-cover-letter', async (req, res) => {
  try {
    validateRequest(req);  
    const coverLetter = await generateLetter(req.body.cvText, req.body.jobDesc);
    res.json({ coverLetter });
  } catch (error) {
    handleError(res, error);
  }
});



const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Running on port ${port}`);
});

function validateRequest(req) {
  if (!req.body.cvText || !req.body.jobDesc) {
    throw new Error('CV text and Job description are required.');
  }
}

async function generateLetter(cvText, jobDesc) {
  try {
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-3.5-turbo-0125',
      prompt: createPrompt(cvText, jobDesc),
      max_tokens: 150
    });
    return response.data.choices[0].text;
  } catch (error) {
    console.error('Error generating letter with OpenAI:', error);
    throw new Error('Failed to generate letter.');
  }
}
app.use((err, req, res, next) => {
  console.error('Unexpected error:', err);
  res.status(500).send('Internal Server Error');
});


function createPrompt(cvText, jobDesc) {
  return `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
  The cover letter should be written in perfect English, in a business professional tone, and should be around 350 words, 
  structured according to the AIDA principle with 4 paragraphs: 
  1. Attention, 2. Interest, 3. Desire, and 4. Action. You should only output the whole cover letter, you don't have to name each paragraph such as "1. Attention" and continue, skip the title and just write the content. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue. Attention: take mission, vision or keywords from the ${jobDesc} and connect it logically to my ${cvText}. The output language should be the same as the input language from the ${jobDesc}.`;
}

function handleError(res, error) {
  console.error('Error:', error);
  res.status(500).send('An error occurred while generating the cover letter.');
}
