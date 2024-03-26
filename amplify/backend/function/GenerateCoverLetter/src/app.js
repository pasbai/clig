const { LambdaClient, InvokeCommand } = require("@aws-sdk/client-lambda");

const lambdaClient = new LambdaClient({ region: "us-east-1" });

exports.handler = async (event) => {
    const { cvText, jobDesc } = JSON.parse(event.body);
    const userId = event.requestContext.authorizer.claims.sub;
    const payload = JSON.stringify({ cvText, jobDesc, userId });

    // Asynchronously invoke ProcessCoverLetterRequest Lambda function using AWS SDK V3
    const command = new InvokeCommand({
        FunctionName: "arn:aws:lambda:us-east-1:041469882000:function:ProcessCoverLetterRequest-clig",
        InvocationType: 'Event',
        Payload: new TextEncoder().encode(payload),
    });

    try {
        const response = await lambdaClient.send(command);
        console.log("Invocation response:", response);
        return {
            statusCode: 202,
            headers: {
                "Access-Control-Allow-Origin": "https://www.clig.ai",
                "Access-Control-Allow-Headers": "Content-Type,Authorization",
                "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
                "Access-Control-Allow-Credentials": "true"
            },
            body: JSON.stringify({ message: "Cover letter generation initiated." })
        };
    } catch (error) {
        console.error("Error invoking ProcessCoverLetterRequest:", error);
        return {
            statusCode: 500,
            headers: {
                "Access-Control-Allow-Origin": "https://www.clig.ai",
                "Access-Control-Allow-Headers": "Content-Type,Authorization",
                "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
                "Access-Control-Allow-Credentials": "true"
            },
            body: JSON.stringify({ error: "Failed to initiate cover letter generation." })
        };
    }
};
