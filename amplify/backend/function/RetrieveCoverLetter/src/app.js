const { DynamoDBClient, QueryCommand } = require("@aws-sdk/client-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

// Initialize the DynamoDB Client with the desired region
const dynamoDBClient = new DynamoDBClient({ region: "us-east-1" });

exports.handler = async (event) => {
    
    const userId = event.requestContext.authorizer.claims.sub;

    const params = new QueryCommand({
        TableName: "CoverLetters-clig",
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: { ":userId": { S: userId } },
        ScanIndexForward: false, // Ensures the results are returned in descending order by sort key
        Limit: 1, // Retrieve only the most recent cover letter
    });

    try {
        const { Items } = await dynamoDBClient.send(params);
        const coverLetterText = Items?.length > 0 ? unmarshall(Items[0]).content : null;
        
        // Check if a cover letter was found
        if (!coverLetterText) {
            return { statusCode: 404, 
                headers: {
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
                    'Access-Control-Allow-Origin': 'https://www.clig.ai',
                    'Access-Control-Allow-Credentials': 'true',
                    'Content-Type': 'text/plain',
                },  
                body: "Cover letter not found."
            };
        }

        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
                'Access-Control-Allow-Origin': 'https://www.clig.ai',
                'Access-Control-Allow-Credentials': 'true',
                'Content-Type': 'text/plain'
            },
            body: coverLetterText, // Directly return the cover letter text
        };
    } catch (error) {
        console.error("Error querying DynamoDB:", error);
        return {
            statusCode: 500,
            headers: {
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
                'Access-Control-Allow-Origin': 'https://www.clig.ai',
                'Access-Control-Allow-Credentials': 'true',
                'Content-Type': 'text/plain',
            },
            body: 'Failed to retrieve cover letter.',
        };
    }
};
