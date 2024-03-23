const { DynamoDBClient, QueryCommand } = require("@aws-sdk/client-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

// Initialize the DynamoDB Client with the desired region
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });

exports.handler = async (event) => {
    // Extract the userId from the event object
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
        const coverLetter = Items.length > 0 ? unmarshall(Items[0]) : null;

        // Check if a cover letter was found
        if (!coverLetter) {
            return {
                statusCode: 404,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Cover letter not found." }),
            };
        }

        // Sending the cover letter content directly
        return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            // Here we're ensuring that we only send the content part
            body: JSON.stringify({ content: coverLetter.content }),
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