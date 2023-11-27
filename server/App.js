require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Configuration, OpenAIApi } = require('openai');


const app = express();

// OpenAI Configuration
const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY, // Set your OpenAI API Key in environment variables
});
const openai = new OpenAIApi(configuration);

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Test route
app.get('/', (req, res) => {
  res.send('Hello from the server!');
});

// POST route to handle cover letter generation
app.post('/generate-cover-letter', async (req, res) => {
  const { cvText, jobDesc } = req.body;

  try {
    const response = await openai.createCompletion({
      model: 'text-davinci-003', // Replace with your chosen model
      prompt: `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}`, // Customize the prompt as needed
      max_tokens: 150,
    });

    res.json({ coverLetter: response.data.choices[0].text });
  } catch (error) {
    console.error('Error with OpenAI API:', error);
    res.status(500).send('Error generating cover letter');
  }
});

// Start the server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
