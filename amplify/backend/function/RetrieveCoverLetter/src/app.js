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
                    "Access-Control-Allow-Headers": "Authorization",
                    "Access-Control-Allow-Methods": "OPTIONS,GET",
                    "Access-Control-Allow-Origin": "https://www.clig.ai",
                    "Access-Control-Allow-Credentials": "true",
                    "Content-Type": "application/json",
                },  
                body: JSON.stringify({ message: "Cover letter not found." })
            };
        }

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Headers": "Authorization",
                "Access-Control-Allow-Methods": "OPTIONS,GET",
                "Access-Control-Allow-Origin": "https://www.clig.ai",
                "Access-Control-Allow-Credentials": "true",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ coverLetter: coverLetterText }) // Wrap the cover letter text in a JSON object
        };
    } catch (error) {
        console.error("Error querying DynamoDB:", error);
        return {
            statusCode: 500,
            headers: {
                "Access-Control-Allow-Headers": "Authorization",
                "Access-Control-Allow-Methods": "OPTIONS,GET",
                "Access-Control-Allow-Origin": "https://www.clig.ai",
                "Access-Control-Allow-Credentials": "true",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ message: "Failed to retrieve cover letter." }),
        };
    }
};
