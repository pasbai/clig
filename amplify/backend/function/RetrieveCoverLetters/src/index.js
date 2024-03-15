/* Amplify Params - DO NOT EDIT
	ENV
	REGION
	API_CLIG31415_APINAME
	API_CLIG31415_APIID
	AUTH_CLIG_USERPOOLID
	STORAGE_COVERLETTERS_NAME
	STORAGE_COVERLETTERS_ARN
	STORAGE_COVERLETTERS_STREAMARN
	TABLE_NAME
Amplify Params - DO NOT EDIT */

const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient();

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);
    
    // Use an environment variable to get the table name
    const tableName = process.env.TABLE_NAME;

    // Extract the userId from the event
    // Note: Modify this line based on how your actual event structure provides the userId
    // If using Cognito with API Gateway, you might need a different way to extract the userId
    const userId = event.requestContext?.identity?.cognitoIdentityId || 'defaultUserId';

    const params = {
        TableName: tableName,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
            ':userId': userId
        }
    };

    try {
        const data = await docClient.query(params).promise();
        return {
            statusCode: 200,
            // Uncomment below to enable CORS requests
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "*"
            },
            body: JSON.stringify(data.Items),
        };
    } catch (err) {
        console.error('Error:', err);
        return {
            statusCode: 500,
            // Uncomment below to enable CORS requests
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "*"
            },
            body: JSON.stringify({ error: err.message }),
        };
    }
};
