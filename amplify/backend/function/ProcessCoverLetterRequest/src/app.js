const OpenAI = require('openai')
const { v4: uuidv4 } = require('uuid');
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const dynamoDBClient = new DynamoDBClient({ region: "us-east-1" }); 
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

// Initialize OpenAI client with the API key
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

exports.handler = async (event) => {
    const { cvText, jobDesc, userId } = event; // Assuming direct invocation passes these directly
    try {
// Generate a unique coverLetterId
const coverLetterId = `${Date.now()}-${uuidv4()}`;

// Openai API call to generate a cover letter based on the given CV and job description. ask gpt to make prompt better, eliminate vanilla speech!!!
const completion = await openai.chat.completions.create({
    messages: [
        { role: "system", content: `Given the following CV: ${cvText} and job description: ${jobDesc}, generate a cover letter. The cover letter should: - Be written in the same language as the job description ${jobDesc} or in the language specified in the ${jobDesc}. - Follow a business professional tone and be approximately 350 words. - Be structured according to the AIDA principle with 4 paragraphs: 1. Attention, 2. Interest, 3. Desire, 4. Action. - Present the content of each paragraph without naming each paragraph (e.g., do not state 1.Attention - Start with engaging and unique phrases, never use generic openings like: I am writing to express my enthusiasm... . A better start would be: I am deeply aligned with the vision of... - Include keywords, mission, vision, and other significant points from the ${jobDesc}, logically connecting them to the ${cvText} to create a compelling, personalized narrative. - Ensure the cover letter reflects the essence and requirements of the ${jobDesc}, showcasing the candidate suitability and enthusiasm for the role.` }
    ],
    model: "gpt-4o",
    max_tokens: 4096,
});
const coverLetterContent = completion.choices[0].message.content;

// DynamoDB operation to store the generated cover letter
await docClient.send(new PutCommand({
    TableName: "CoverLetters-clig",
    Item: {
        userId,
        coverLetterId,
        content: coverLetterContent,
        creationDate: new Date().toISOString(),
        ttl: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60), // TTL for 30 days
    }
}));

console.log("Cover letter generated and saved.");
return {
    statusCode: 200,
    body: JSON.stringify({ message: "Cover letter generation completed successfully." })
};
} catch (error) {
console.error("Error:", error);
return {
    statusCode: 500,
    body: JSON.stringify({ error: "An error occurred during the operation." })
};
}
};