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

    // Input validation
    if (!cvText || !jobDesc || !userId) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: "Missing required fields: cvText, jobDesc, or userId." })
        };
    }

    try {
// Generate a unique coverLetterId
const coverLetterId = `${Date.now()}-${uuidv4()}`;

const completion = await openai.chat.completions.create({
    messages: [{ 
        role: "system", 
        content: `You are an expert in writing professional cover letters. Using the provided CV ${cvText} and job description ${jobDesc}, generate a compelling cover letter that:
            - Matches the language of the job description or a specified language within it.
            - Maintains a professional tone and is approximately 350 words long.
            - Follows the AIDA principle (Attention, Interest, Desire, Action) without explicitly naming the sections.
            - Avoids generic openings like "I am writing to express my enthusiasm..." and instead starts with engaging phrases like "I am deeply aligned with your company's vision..."
            - Incorporates keywords, mission, vision, and other relevant details from the job description to make it personalized and impactful.
            - Highlights the candidate's suitability for the role by logically connecting their CV details with the job requirements and pain points of the company. Make it human, solution-oriented and eliminate any traces of vanilla language. Focus should be on how to show the value you bring to the company.`
        }],
            model: "gpt-4o",
            max_tokens: 9999, //max is 16384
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

console.log(`Cover letter generated for userId ${userId} with coverLetterId ${coverLetterId}`);

return {
    statusCode: 200,
    body: JSON.stringify({ 
        message: "Cover letter generation completed successfully.",
        coverLetterId,
        content: coverLetterContent
    })
};

} catch (error) {
    console.error("Error:", error);
    return {
        statusCode: 500,
        body: JSON.stringify({ error: "Failed to process request. Please try again later." })
    };
}
};
