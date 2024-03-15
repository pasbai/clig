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
const { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const awsServerlessExpressMiddleware = require('aws-serverless-express/middleware')
const bodyParser = require('body-parser')
const express = require('express')
const OpenAI = require('openai');
const jwt = require("jsonwebtoken"); // If needed to manually parse JWT token

const ddbClient = new DynamoDBClient({ region: "us-east-1" });
const docClient = DynamoDBDocumentClient.from(ddbClient);
const sqsClient = new SQSClient({ region: "us-east-1" });
const queueUrl = "https://sqs.us-east-1.amazonaws.com/041469882000/clig";

exports.handler = async (event) => {
    // Assuming the userId is passed in the event body or as a path parameter
    const userId = event.requestContext.authorizer.claims.sub; // Adjust based on actual event structure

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
        const { cvText, jobDesc } = JSON.parse(message.Body);
        const completion = await openai.createCompletion({
            model: "text-davinci-002",
            prompt: `Generate a cover letter based on this CV: ${cvText} and job description: ${jobDesc}.`,
            max_tokens: 1024,
        });

        const coverLetterContent = completion.choices[0].text;
        console.log("Generated Cover Letter:", coverLetterContent);

        await docClient.send(new PutCommand({
            TableName: "CoverLetters",
            Item: {
                userId: userId,
                coverLetterId: message.MessageId, // Consider generating a more meaningful ID
                content: coverLetterContent,
                creationDate: new Date().toISOString(),
                ttl: Math.floor(Date.now() / 1000) + 86400, // TTL for 24 hours
            },
        }));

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

// Extras 
const userIdPresent = false; // TODO: update in case is required to use that definition
const partitionKeyName = "";
const partitionKeyType = "";
const sortKeyName = "";
const sortKeyType = "";
const hasSortKey = sortKeyName !== "";
const path = "/item";
const UNAUTH = 'UNAUTH';
const hashKeyPath = '/:' + partitionKeyName;
const sortKeyPath = hasSortKey ? '/:' + sortKeyName : '';

// declare a new express app
const app = express()
app.use(bodyParser.json())
app.use(awsServerlessExpressMiddleware.eventContext())

// Enable CORS for all methods
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*")
  res.header("Access-Control-Allow-Headers", "*")
  next()
});

// convert url string param to expected Type
const convertUrlType = (param, type) => {
  switch(type) {
    case "N":
      return Number.parseInt(param);
    default:
      return param;
  }
}


// Initialize OpenAI client with the API key
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.handler = async () => {
  try {
      // Receive message from SQS
      const receiveParams = {
          QueueUrl: queueUrl,
          MaxNumberOfMessages: 1,
      };
      const receivedMessages = await sqsClient.send(new ReceiveMessageCommand(receiveParams));
      
      if (!receivedMessages.Messages || receivedMessages.Messages.length === 0) {
          console.log("No messages to process.");
          return;
      }

      const message = receivedMessages.Messages[0];
      const { cvText, jobDesc } = JSON.parse(message.Body);

      // Using the OpenAI example structure for your use case
      const completion = await openai.chat.completions.create({
          messages: [
              { role: "system", content: "Given the following CV: ${cvText} and job description: ${jobDesc}, generate a cover letter. The cover letter should: - Be written in the same language as the job description ${jobDesc}. - Follow a business professional tone and be approximately 350 words. - Be structured according to the AIDA principle with 4 paragraphs: 1) Attention, 2) Interest, 3) Desire, 4) Action. - Present the content of each paragraph without naming each paragraph (e.g., do not state 1.Attention - Start with engaging and unique phrases, avoiding generic openings like: I am writing to express my enthusiasm... . A better start would be: I am deeply aligned with the vision of... - Include keywords, mission, vision, and other significant points from the job description, logically connecting them to the ${cvText} to create a compelling, personalized narrative. - Ensure the cover letter reflects the essence and requirements of the ${jobDesc}, showcasing the candidate suitability and enthusiasm for the role." }
          ],
          model: "gpt-4",
          response_format: { "type": "json_object" },
          max_tokens: "4096",
      });

      console.log(completion.choices[0].message.content);

      // Optionally delete the message from SQS queue to prevent reprocessing
      const deleteParams = {
          QueueUrl: queueUrl,
          ReceiptHandle: message.ReceiptHandle,
      };
      await sqsClient.send(new DeleteMessageCommand(deleteParams));

  } catch (error) {
      console.error("Error processing message: ", error);
  }
};

/************************************
* HTTP Get method to list objects *
************************************/

app.get(path, async function(req, res) {
  var params = {
    TableName: tableName,
    Select: 'ALL_ATTRIBUTES',
  };

  try {
    const data = await ddbDocClient.send(new ScanCommand(params));
    res.json(data.Items);
  } catch (err) {
    res.statusCode = 500;
    res.json({error: 'Could not load items: ' + err.message});
  }
});

/************************************
 * HTTP Get method to query objects *
 ************************************/

app.get(path + hashKeyPath, async function(req, res) {
  const condition = {}
  condition[partitionKeyName] = {
    ComparisonOperator: 'EQ'
  }

  if (userIdPresent && req.apiGateway) {
    condition[partitionKeyName]['AttributeValueList'] = [req.apiGateway.event.requestContext.identity.cognitoIdentityId || UNAUTH ];
  } else {
    try {
      condition[partitionKeyName]['AttributeValueList'] = [ convertUrlType(req.params[partitionKeyName], partitionKeyType) ];
    } catch(err) {
      res.statusCode = 500;
      res.json({error: 'Wrong column type ' + err});
    }
  }

  let queryParams = {
    TableName: tableName,
    KeyConditions: condition
  }

  try {
    const data = await ddbDocClient.send(new QueryCommand(queryParams));
    res.json(data.Items);
  } catch (err) {
    res.statusCode = 500;
    res.json({error: 'Could not load items: ' + err.message});
  }
});

/*****************************************
 * HTTP Get method for get single object *
 *****************************************/

app.get(path + '/object' + hashKeyPath + sortKeyPath, async function(req, res) {
  const params = {};
  if (userIdPresent && req.apiGateway) {
    params[partitionKeyName] = req.apiGateway.event.requestContext.identity.cognitoIdentityId || UNAUTH;
  } else {
    params[partitionKeyName] = req.params[partitionKeyName];
    try {
      params[partitionKeyName] = convertUrlType(req.params[partitionKeyName], partitionKeyType);
    } catch(err) {
      res.statusCode = 500;
      res.json({error: 'Wrong column type ' + err});
    }
  }
  if (hasSortKey) {
    try {
      params[sortKeyName] = convertUrlType(req.params[sortKeyName], sortKeyType);
    } catch(err) {
      res.statusCode = 500;
      res.json({error: 'Wrong column type ' + err});
    }
  }

  let getItemParams = {
    TableName: tableName,
    Key: params
  }

  try {
    const data = await ddbDocClient.send(new GetCommand(getItemParams));
    if (data.Item) {
      res.json(data.Item);
    } else {
      res.json(data) ;
    }
  } catch (err) {
    res.statusCode = 500;
    res.json({error: 'Could not load items: ' + err.message});
  }
});


/************************************
* HTTP put method for insert object *
*************************************/

app.put(path, async function(req, res) {

  if (userIdPresent) {
    req.body['userId'] = req.apiGateway.event.requestContext.identity.cognitoIdentityId || UNAUTH;
  }

  let putItemParams = {
    TableName: tableName,
    Item: req.body
  }
  try {
    let data = await ddbDocClient.send(new PutCommand(putItemParams));
    res.json({ success: 'put call succeed!', url: req.url, data: data })
  } catch (err) {
    res.statusCode = 500;
    res.json({ error: err, url: req.url, body: req.body });
  }
});

/************************************
* HTTP post method for insert object *
*************************************/

app.post(path, async function(req, res) {

  if (userIdPresent) {
    req.body['userId'] = req.apiGateway.event.requestContext.identity.cognitoIdentityId || UNAUTH;
  }

  let putItemParams = {
    TableName: tableName,
    Item: req.body
  }
  try {
    let data = await ddbDocClient.send(new PutCommand(putItemParams));
    res.json({ success: 'post call succeed!', url: req.url, data: data })
  } catch (err) {
    res.statusCode = 500;
    res.json({ error: err, url: req.url, body: req.body });
  }
});

/**************************************
* HTTP remove method to delete object *
***************************************/

app.delete(path + '/object' + hashKeyPath + sortKeyPath, async function(req, res) {
  const params = {};
  if (userIdPresent && req.apiGateway) {
    params[partitionKeyName] = req.apiGateway.event.requestContext.identity.cognitoIdentityId || UNAUTH;
  } else {
    params[partitionKeyName] = req.params[partitionKeyName];
     try {
      params[partitionKeyName] = convertUrlType(req.params[partitionKeyName], partitionKeyType);
    } catch(err) {
      res.statusCode = 500;
      res.json({error: 'Wrong column type ' + err});
    }
  }
  if (hasSortKey) {
    try {
      params[sortKeyName] = convertUrlType(req.params[sortKeyName], sortKeyType);
    } catch(err) {
      res.statusCode = 500;
      res.json({error: 'Wrong column type ' + err});
    }
  }

  let removeItemParams = {
    TableName: tableName,
    Key: params
  }

  try {
    let data = await ddbDocClient.send(new DeleteCommand(removeItemParams));
    res.json({url: req.url, data: data});
  } catch (err) {
    res.statusCode = 500;
    res.json({error: err, url: req.url});
  }
});

app.listen(3000, function() {
  console.log("App started")
});




// Export the app object. When executing the application local this does nothing. However,
// to port it to AWS Lambda we will create a wrapper around that will load the app from
// this file
module.exports = app
