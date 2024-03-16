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
const { SQSClient, SendMessageCommand } = require('@aws-sdk/client-sqs');

// Initialize express application
const app = express();
app.use(bodyParser.json());

const sqsClient = new SQSClient({ region: 'us-east-1' });
const queueUrl = "https://sqs.us-east-1.amazonaws.com/041469882000/clig";

// // Configure CORS
// app.use(cors({
//   origin: 'https://www.clig.ai',
//   methods: [ 'GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key', 'X-Amz-Security-Token'],
//   credentials: true,
// }));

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

// Convert the Express app to a Lambda-compatible server
const server = awsServerlessExpress.createServer(app);

// Export the Lambda handler
exports.handler = (event, context) => {
  return awsServerlessExpress.proxy(server, event, context, 'PROMISE').promise;
};