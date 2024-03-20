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
    });

    try {
        // Send the query command to DynamoDB
        const { Items } = await dynamoDBClient.send(params);

        // Unmarshall the DynamoDB items to a more readable format
        const coverLetters = Items.map(item => unmarshall(item));

        // Respond with the query results
        return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(coverLetters),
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
