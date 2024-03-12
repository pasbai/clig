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
// const OpenAI = require('openai');
const { SQSClient, SendMessageCommand } = require('@aws-sdk/client-sqs');

// Initialize express application
const app = express();
app.use(bodyParser.json());

const sqsClient = new SQSClient({ region: 'us-east-1' });
const queueUrl = "https://sqs.us-east-1.amazonaws.com/041469882000/clig";

// // Load the OpenAI API key from environment variables
// const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Configure CORS
app.use(cors({
  origin: 'https://www.clig.ai',
  methods: [ 'GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key', 'X-Amz-Security-Token'],
  credentials: true,
}));

// // Initialize OpenAI client with the API key
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// POST endpoint for generating cover letters
app.post('/generate-cover-letter', async (req, res) => {
  const { cvText, jobDesc } = req.body;

  // Validate input
  if (!cvText || !jobDesc) {
    return res.status(400).json({ error: "CV text and Job description are required." });
  }

  // Prepare the message for SQS
  const params = {
    MessageBody: JSON.stringify({ cvText, jobDesc }),
    QueueUrl: queueUrl,
  };

  try {
    await sqsClient.send(new SendMessageCommand(params));
    res.status(202).json({ message: 'Request received and will be processed.' });
  } catch (error) {
    console.error('Error sending message to SQS:', error);
    res.status(500).json({ error: 'Failed to process request.' });
  }
});

//   try {
//     const completion = await openai.chat.completions.create({
//       messages: [{role: "system", content: 'Given the following CV: ${cvText} and job description: ${jobDesc}, generate a cover letter. The cover letter should: - Be written in the same language as the job description ${jobDesc}. - Follow a business professional tone and be approximately 350 words. - Be structured according to the AIDA principle with 4 paragraphs: 1) Attention, 2) Interest, 3) Desire, 4) Action. - Present the content of each paragraph without naming each paragraph (e.g., do not state 1.Attention - Start with engaging and unique phrases, avoiding generic openings like: I am writing to express my enthusiasm... . A better start would be: I am deeply aligned with the vision of... - Include keywords, mission, vision, and other significant points from the job description, logically connecting them to the ${cvText} to create a compelling, personalized narrative. - Ensure the cover letter reflects the essence and requirements of the ${jobDesc}, showcasing the candidate suitability and enthusiasm for the role.'}],
//       model: "gpt-4",
//       response_format: { "type": "json_object" },
//       max_tokens: "4096",

//     });

//     console.log(completion.choices[0]);
//     res.json({ coverLetter: completion.choices[0].message.content });

//   } catch (error) {
//     console.error('Error with OpenAI API:', error);
//     res.status(500).json({ error: 'An error occurred while generating the cover letter.' });
//   }
// });

// Convert the Express app to a Lambda-compatible server
const server = awsServerlessExpress.createServer(app);

// Export the Lambda handler
exports.handler = (event, context) => {
  return awsServerlessExpress.proxy(server, event, context, 'PROMISE').promise;
};