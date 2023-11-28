require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { OpenAIApi } = require('openai');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const openai = new OpenAIApi({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get('/', (req, res) => {
  res.send('Hello from the server!');
});

app.post('/generate-cover-letter', async (req, res) => {
  const { cvText, jobDesc } = req.body;

  try {
    const response = await openai.createCompletion({
      model: 'text-davinci-003',
      prompt: `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
      The cover letter should be written in perfect English, business professional tone, maximum around 350 words. 
      It should be written according to the AIDA principle Attention, Interest, Desire, and Action, 4 paragraphs long 
      (1. Attention, 2. Interest, 3. Desire, 4. Action.)`,
      max_tokens: 150,
    });

    res.json({ coverLetter: response.data.choices[0].text });
  } catch (error) {
    console.error('Error with OpenAI API:', error);
    res.status(500).send('Error generating cover letter');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
