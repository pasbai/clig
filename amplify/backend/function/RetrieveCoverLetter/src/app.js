const { DynamoDBClient, QueryCommand } = require("@aws-sdk/client-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

// Initialize the DynamoDB Client with the desired region
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });

exports.handler = async (event) => {
    // Extract the userId from the event object
    // This assumes your API Gateway is configured to pass the Cognito user pool claim through
    const userId = event.requestContext.authorizer.claims.sub;

    // Specify your DynamoDB table name via environment variables
    const tableName = process.env.TABLE_NAME;

    // Set up the query parameters
    const params = new QueryCommand({
        TableName: tableName,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: {
            ":userId": { S: userId },
        },
        ScanIndexForward: false, // Ensures the results are returned in descending order by sort key
        Limit: 1, // Retrieve only the most recent cover letter
    });

    try {
        const { Items } = await dynamoDBClient.send(params);
        const coverLetter = Items.map(item => unmarshall(item))[0]; // Take the first (most recent) item

        // Check if a cover letter was found
        if (!coverLetter) {
            return {
                statusCode: 404,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Cover letter not found." }),
            };
        }

        return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(coverLetter), // Return a single cover letter object
        };
    } catch (error) {
        console.error("Error querying DynamoDB:", error);
        return {
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: "Failed to retrieve cover letter." }),
        };
    }
};
