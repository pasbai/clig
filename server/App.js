import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import dotenv from 'dotenv';
dotenv.config();

// Dynamic import for OpenAI
import('openai').then(openaiModule => {
  const { Configuration, OpenAIApi } = openaiModule;
  const configuration = new Configuration({
    apiKey: process.env.OPENAI_API_KEY,
  });
  const openai = new OpenAIApi(configuration);

  const app = express();
  app.use(cors());
  app.use(json());

  // Test route
  app.get('/', (req, res) => {
    res.send('Hello from the server!');
  });

  // POST route to handle cover letter generation
  app.post('/generate-cover-letter', async (req, res) => {
      const { cvText, jobDesc } = req.body;
    
      try {
        const response = await openai.createCompletion({
          model: 'text-davinci-003',
          prompt: `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
          The cover letter should be written in perfect English, business professional tone, maximum around 350 words. 
          It should be written according to the AIDA principle Attention, Interest, Desire and Action, 4 paragraphs long 
          (1. Attention, 2. Interest, 3. Desire and 4. Action.)`,
          max_tokens: 150,
        });
    
        res.json({ coverLetter: response.data.choices[0].text });
      } catch (error) {
        console.error('Error with OpenAI API:', error);
        res.status(500).send('Error generating cover letter');
      }
    });

  // Start the server
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
