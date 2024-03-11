/*
Copyright (c) 2024, Patrick Sackmann

All rights reserved.

This software and associated documentation files (the "Software") are the proprietary information of Patrick Sackmann and are confidential in nature. No part of the Software, including this documentation, may be copied, modified, distributed, reproduced, or transmitted in any form or by any means, without the prior written permission of Patrick Sackmann.

For permissions beyond the scope of this license, write to contact@clig.ai.
*/


/* Amplify Params - DO NOT EDIT
	API_C314159_APIID
	API_C314159_APINAME
	AUTH_CLIG_USERPOOLID
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const express = require('express')
const bodyParser = require('body-parser')
const awsServerlessExpress = require('aws-serverless-express');
const cors = require('cors');
const { Configuration, OpenAIApi } = require('openai');

// Load the OpenAI API key from environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;


// Initialize express application
const app = express();
app.use(bodyParser.json());

// Configure CORS
app.use(cors({
  origin: 'https://www.clig.ai',
  methods: [ 'GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key', 'X-Amz-Security-Token'],
  credentials: true,
}));

// Initialize OpenAI client with the API key
const configuration = new Configuration({
  apiKey: OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// POST endpoint for generating cover letters
app.post('/generate-cover-letter', async (req, res) => {
  const { cvText, jobDesc } = req.body;

  // Validate input
  if (!cvText || !jobDesc) {
    return res.status(400).json({ error: "CV text and Job description are required." });
  }

  try {
    const response = await openai.createCompletion({
      model: "gpt-4-0125-preview",
      prompt: `Given the following CV: ${cvText} and job description: ${jobDesc}, generate a cover letter. The cover letter should:
      - Be written in the same language as the job description ${jobDesc}.
      - Follow a business professional tone and be approximately 350 words.
      - Be structured according to the AIDA principle with 4 paragraphs: 1) Attention, 2) Interest, 3) Desire, 4) Action. 
      - Present the content of each paragraph without naming each paragraph (e.g., avoid stating "1. Attention" etc.).
      - Start with engaging and unique phrases, avoiding generic openings like "I am writing to express my enthusiasm...". A better start would be "I am deeply aligned with the vision of...".
      - Include keywords, mission, vision, and other significant points from the job description, logically connecting them to the CV to create a compelling, personalized narrative.
      
      Ensure the cover letter reflects the essence and requirements of the job description, showcasing the candidate's suitability and enthusiasm for the role.`,
      max_tokens: 4096,
      temperature: 0.7,
    });

      // Respond with the generated cover letter
    res.json({ coverLetter: response.data.choices[0].text.trim() });
  } catch (error) {
    console.error('Error with OpenAI API:', error);
    res.status(500).json({ error: 'An error occurred while generating the cover letter.' });
  }
});

// Convert the Express app to a Lambda-compatible server
const server = awsServerlessExpress.createServer(app);

// Export the Lambda handler
exports.handler = (event, context) => {
  return awsServerlessExpress.proxy(server, event, context, 'PROMISE').promise;
};