const { DynamoDBClient, QueryCommand } = require("@aws-sdk/client-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");
const { getEnvVariable } = require("./utils"); // Assume a utility function to safely fetch env variables

// Initialize DynamoDB Client
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });

exports.handler = async (event) => {
    const userId = event.requestContext.authorizer.claims.sub;
    const tableName = getEnvVariable("TABLE_NAME");

    const params = {
        TableName: tableName,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: {
            ":userId": { S: userId },
        },
    };

    try {
        const { Items } = await dynamoDBClient.send(new QueryCommand(params));
        const coverLetters = Items.map(item => unmarshall(item));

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
