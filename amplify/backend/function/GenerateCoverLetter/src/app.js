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
const awsServerlessExpressMiddleware = require('aws-serverless-express/middleware')
const cors = require('cors');
const { Configuration, OpenAIApi } = require('openai');

// AWS Lambda environment variable for OpenAI API key
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// declare a new express app
const app = express();
app.use(bodyParser.json());
app.use(awsServerlessExpressMiddleware.eventContext());

// Configure CORS
app.use(cors({
  origin: 'https://www.clig.ai',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key', 'X-Amz-Security-Token'],
  credentials: true,
}));

// Initialize OpenAI client
const configuration = new Configuration({ apiKey: OPENAI_API_KEY });
const openai = new OpenAIApi(configuration);

// Define the route for generating cover letters
app.post('/generate-cover-letter', async (req, res) => {
  const { cvText, jobDesc } = req.body;

  if (!cvText || !jobDesc) {
    return res.status(400).send({
      error: "CV text and Job description are required.",
      headers: {
        "Access-Control-Allow-Origin": "https://www.clig.ai",
      }
    });
  }

  try {
    const response = await openai.createCompletion({
      model: "gpt-3.5-turbo-0125",
      prompt: `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}. 
      The cover letter should be written in a business professional tone and around 350 words, 
      structured according to the AIDA principle with 4 paragraphs: (1. Attention, 2. Interest, 3. Desire, and 4. Action.) You should only output the whole cover letter, you don't have to name each paragraph such as "1. Attention" and continue, skip the title and just write the content. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue. Attention: take mission, vision or keywords from the ${jobDesc} and connect it logically to the ${cvText}. Avoid generic phrases and aim for a personalized and compelling narrative. The output language of the cover letter should be the same as the ${jobDesc}.`,
      max_tokens: 4096,
      temperature: 0.7,
    });

    res.set({
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "https://www.clig.ai",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    }).status(200).send({ coverLetter: response.data.choices[0].text.trim() });
  } catch (error) {
    console.error('Error with OpenAI API:', error);
    res.status(500).send({
      error: 'An error occurred while generating the cover letter.',
      headers: {
        "Access-Control-Allow-Origin": "https://www.clig.ai",
      }
    });
  }
});

module.exports = app;