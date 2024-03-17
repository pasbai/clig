/*
Copyright 2017 - 2017 Amazon.com, Inc. or its affiliates. All Rights Reserved.
Licensed under the Apache License, Version 2.0 (the "License"). You may not use this file except in compliance with the License. A copy of the License is located at
    http://aws.amazon.com/apache2.0/
or in the "license" file accompanying this file. This file is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and limitations under the License.
*/




const express = require('express')
const bodyParser = require('body-parser')
const awsServerlessExpress = require('aws-serverless-express');
// const cors = require('cors');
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