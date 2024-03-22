const AWS = require('aws-sdk');
const { LambdaClient, InvokeCommand } = require("@aws-sdk/client-lambda");
const lambda = new AWS.Lambda(); //is this correct with v3???

exports.handler = async (event) => {
    const { cvText, jobDesc } = JSON.parse(event.body);
    const userId = event.requestContext.authorizer.claims.sub;

    const payload = JSON.stringify({ cvText, jobDesc, userId });

    // Asynchronously invoke ProcessCoverLetterRequest Lambda function
    const params = {
        FunctionName: process.env.FUNCTION_ARN,
        InvocationType: 'Event', // Asynchronous invocation
        Payload: payload,
    };

    try {
        await lambda.invoke(params).promise();
        return {
            statusCode: 202,
            body: JSON.stringify({ message: "Cover letter generation initiated." })
        };
    } catch (error) {
        console.error("Error invoking ProcessCoverLetterRequest:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Failed to initiate cover letter generation." })
        };
    }
};
