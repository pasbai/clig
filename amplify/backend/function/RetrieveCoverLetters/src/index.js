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

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);
    return {
        statusCode: 200,
    //  Uncomment below to enable CORS requests
    //  headers: {
    //      "Access-Control-Allow-Origin": "*",
    //      "Access-Control-Allow-Headers": "*"
    //  },
        body: JSON.stringify('Hello from Lambda!'),
    };
};

const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    // Use an environment variable to get the table name
    const tableName = process.env.TABLE_NAME;

    // Assuming you're correctly fetching the user's ID from the event
    const userId = event.requestContext.identity.cognitoIdentityId;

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
            body: JSON.stringify(data.Items)
        };
    } catch (err) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message })
        };
    }
};
