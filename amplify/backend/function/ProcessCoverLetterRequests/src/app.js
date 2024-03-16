/*
Copyright 2017 - 2017 Amazon.com, Inc. or its affiliates. All Rights Reserved.
Licensed under the Apache License, Version 2.0 (the "License"). You may not use this file except in compliance with the License. A copy of the License is located at
    http://aws.amazon.com/apache2.0/
or in the "license" file accompanying this file. This file is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and limitations under the License.
*/

/* Amplify Params - DO NOT EDIT
	ENV
	REGION
	API_CLIG31415_APINAME
	API_CLIG31415_APIID
	AUTH_CLIG_USERPOOLID
	FUNCTION_GENERATECOVERLETTER_NAME
	STORAGE_COVERLETTERS_NAME
	STORAGE_COVERLETTERS_ARN
	STORAGE_COVERLETTERS_STREAMARN
	OPENAI_API_KEY
Amplify Params - DO NOT EDIT */

const { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } = require("@aws-sdk/client-sqs");
const { DynamoDBClient, PutCommand } = require("@aws-sdk/client-dynamodb");
const OpenAI = require('openai');


const ddbClient = new DynamoDBClient({ region: "us-east-1" });
const docClient = DynamoDBDocumentClient.from(ddbClient);
const sqsClient = new SQSClient({ region: "us-east-1" });
const queueUrl = "https://sqs.us-east-1.amazonaws.com/041469882000/clig";

// Initialize OpenAI client with the API key
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.handler = async (event) => {
  try {
      const receivedMessages = await sqsClient.send(new ReceiveMessageCommand({
          QueueUrl: queueUrl,
          MaxNumberOfMessages: 1,
      }));

      if (!receivedMessages.Messages || receivedMessages.Messages.length === 0) {
          console.log("No messages to process.");
          return { statusCode: 200, body: JSON.stringify({ message: "No messages to process" }) };
      }

      const message = receivedMessages.Messages[0];
      const { cvText, jobDesc, userId } = JSON.parse(message.Body); // Ensure userId is included in the message

      // Using the OpenAI example structure for your use case
      const completion = await openai.chat.completions.create({
        messages: [
            { role: "system", content: "Given the following CV: ${cvText} and job description: ${jobDesc}, generate a cover letter. The cover letter should: - Be written in the same language as the job description ${jobDesc}. - Follow a business professional tone and be approximately 350 words. - Be structured according to the AIDA principle with 4 paragraphs: 1) Attention, 2) Interest, 3) Desire, 4) Action. - Present the content of each paragraph without naming each paragraph (e.g., do not state 1.Attention - Start with engaging and unique phrases, avoiding generic openings like: I am writing to express my enthusiasm... . A better start would be: I am deeply aligned with the vision of... - Include keywords, mission, vision, and other significant points from the job description, logically connecting them to the ${cvText} to create a compelling, personalized narrative. - Ensure the cover letter reflects the essence and requirements of the ${jobDesc}, showcasing the candidate suitability and enthusiasm for the role." }
        ],
        model: "gpt-4",
        response_format: { type: "json_object" },
        max_tokens: "4096",
    });

    // Assuming the model's JSON output is directly usable
    const coverLetterContent = JSON.parse(completion.data.choices[0].message.content);
    console.log("Generated Cover Letter:", coverLetterContent);

    // Save generated cover letter to DynamoDB
    await docClient.send(new PutCommand({
      TableName: "coverLetters",
      Item: {
          userId: userId,
          coverLetterId: message.MessageId, // Consider generating a more meaningful ID
          content: coverLetterContent,
          creationDate: new Date().toISOString(),
          ttl: Math.floor(Date.now() / 1000) + (86400 * 7), // TTL for 7 days
      },
  }));

  // Optionally delete the message from the SQS queue to prevent reprocessing
  await sqsClient.send(new DeleteMessageCommand({
      QueueUrl: queueUrl,
      ReceiptHandle: message.ReceiptHandle,
  }));

  return { statusCode: 200, body: JSON.stringify({ message: "Cover letter processed and saved" }) };
} catch (error) {
  console.error("Error:", error);
  return { statusCode: 500, body: JSON.stringify({ error: "Failed to process cover letter request" }) };
}
};