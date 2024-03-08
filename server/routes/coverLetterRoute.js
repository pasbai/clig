import express from 'express';
import { body, validationResult } from 'express-validator';
import dotenv from 'dotenv';
import OpenAI from "openai";

dotenv.config();

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

router.post('/generate-cover-letter', [
  body('cvText').trim().escape().notEmpty().withMessage('CV text is required.'),
  body('jobDesc').trim().escape().notEmpty().withMessage('Job description is required.')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { cvText, jobDesc } = req.body;
  try {
    const coverLetter = await generateLetter(cvText, jobDesc);
    res.json({ coverLetter });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).send('An error occurred while generating the cover letter.');
  }
});

async function generateLetter(cvText, jobDesc) {
  const prompt = `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
  The cover letter should be written in a business professional tone, and should be around 35 words, 
  structured according to the AIDA principle with 4 paragraphs: (1. Attention, 2. Interest, 3. Desire, and 4. Action.) You should only output the whole cover letter, you don't have to name each paragraph such as "1. Attention" and continue, skip the title and just write the content. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue. Attention: take mission, vision or keywords from the ${jobDesc} and connect it logically to my ${cvText}. Avoid generic phrases and aim for a personalized and compelling narrative. The output language of the cover letter should be the same as the ${jobDesc}.`;

  try {
    const response = await openai.createCompletion({
      model: "gpt-3.5-turbo-0125",
      prompt,
      max_tokens: 1024,
      temperature: 0.7,
    });

    return response.data.choices[0].text.trim();
  } catch (error) {
    console.error('Error generating letter with OpenAI:', error);
    throw error;
  }
}

export default router;
