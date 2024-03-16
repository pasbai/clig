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

exports.handler = async (event) => {
    const userId = event.requestContext.authorizer.claims.sub;
    const tableName = process.env.TABLE_NAME;

    const params = {
        TableName: tableName,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId }
    };

    try {
        const data = await docClient.query(params).promise();
        return {
            statusCode: 200,
            body: JSON.stringify(data.Items),
        };
    } catch (err) {
        console.error(err);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message }),
        };
    }
};