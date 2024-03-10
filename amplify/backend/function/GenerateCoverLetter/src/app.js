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
	OPENAI_API_KEY
Amplify Params - DO NOT EDIT */

const express = require('express')
const bodyParser = require('body-parser')
const awsServerlessExpressMiddleware = require('aws-serverless-express/middleware')
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { Configuration, OpenAIApi } = require("openai");
const cors = require('cors');

// AWS Lambda environment variable for OpenAI API key
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// declare a new express app
const app = express()
app.use(bodyParser.json())
app.use(awsServerlessExpressMiddleware.eventContext())

// // Enable CORS for all methods (original)
// app.use(function(req, res, next) {
//   res.header("Access-Control-Allow-Origin", "https://www.clig.ai")
//   res.header("Access-Control-Allow-Headers", "*")
//   next()
// });

app.use(cors({
  origin: 'https://www.clig.ai',
  methods: ['GET, POST, PUT, DELETE, OPTIONS'],
  credentials: true,
}))

// Add headers before the routes are defined
app.use(function (req, res, next) {

  // Website you wish to allow to connect
  res.setHeader('Access-Control-Allow-Origin', 'https://www.clig.ai');

  // Request methods you wish to allow
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

  // Request headers you wish to allow
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

  // Set to true if you need the website to include cookies in the requests sent
  // to the API (e.g. in case you use sessions)
  res.setHeader('Access-Control-Allow-Credentials', true);
// Pass to next layer of middleware
next();
});

// // Enable CORS for all methods
// app.use(function(req, res, next) {
//   res.header("Access-Control-Allow-Origin", "https://www.clig.ai"); // Specify your frontend domain
//   res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
//   res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
//   res.header("Access-Control-Allow-Credentials", "true"); // To allow cookies
//   next();
// });

// Configure the OpenAI API client
const configuration = new Configuration({
  apiKey: OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// POST method for generating cover letters
app.post('/api/generate-cover-letter', async function(req, res) {
  const { cvText, jobDesc } = req.body;

  if (!cvText || !jobDesc) {
    return res.status(400).json({ error: "CV text and Job description are required." });
  }

  try {
    const response = await openai.createCompletion({
      model: "gpt-3.5-turbo-0125",
      prompt: `Create a cover letter based on this CV: ${cvText} and this job description: ${jobDesc}.
      The cover letter should be written in a business professional tone, and should be around 350 words,
      structured according to the AIDA principle with 4 paragraphs: (1. Attention, 2. Interest, 3. Desire, and 4. Action.) You should only output the whole cover letter, you don't have to name each paragraph such as "1. Attention" and continue, skip the title and just write the content. Avoid generic starting phrases like: "I am writing to express my enthusiasm...", better is for example: "I am deeply aligned with the vision of..." and continue. Attention: take mission, vision or keywords from the ${jobDesc} and connect it logically to my ${cvText}. Avoid generic phrases and aim for a personalized and compelling narrative. The output language of the cover letter should be the same as the ${jobDesc}.`,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const coverLetter = response.data.choices[0].text.trim();
    res.json({ coverLetter });
  } catch (error) {
    console.error('Error with OpenAI API:', error);
    res.status(500).send('An error occurred while generating the cover letter.');
  }
});

app.listen(3000, function() {
  console.log("App started");
});

module.exports = app;