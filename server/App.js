import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import OpenAI from 'openai'; // Correct import as per OpenAI docs

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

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
  const response = await openaiClient.createCompletion({
    model: 'text-davinci-003',
    prompt: createPrompt(cvText, jobDesc),
    max_tokens: 150
  });
  return response.data.choices[0].text;
}

function createPrompt(cvText, jobDesc) {
  return `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
  The cover letter should be written in perfect English, in a business professional tone, and should be around 350 words, 
  structured according to the AIDA principle with 4 paragraphs: 
  1. Attention, 2. Interest, 3. Desire, and 4. Action. You should only output the whole cover letter. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue.;
}

function handleError(res, error) {
  console.error('Error:', error);
  res.status(500).send('An error occurred while generating the cover letter.');
}
