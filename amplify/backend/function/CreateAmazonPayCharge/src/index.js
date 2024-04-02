

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
const { LambdaClient } = require("@aws-sdk/client-lambda");
const Client = require('@amazonpay/amazon-pay-api-sdk-nodejs');

const lambdaClient = new LambdaClient({ region: "us-east-1" });

exports.handler = async (event) => {
    // Amazon Pay configuration
    const config = {
        publicKeyId: 'SANDBOX-AHBB7FO7L65I26QRYR2XFN7A',
        privateKey: process.env.OPENAI_API_KEY,
        region: 'eu',
        algorithm: 'AMZN-PAY-RSASSA-PSS-V2' 
    };
    // Initialize Amazon Pay client
    const testPayClient = new Client.AmazonPayClient(config);

    // Payload for Amazon Pay
    const payload = {
        webCheckoutDetails: {
            checkoutResultReturnUrl: "https://www.clig.ai",
            checkoutMode: 'ProcessOrder'
        },
        paymentDetails: {
            paymentIntent: "AuthorizeWithCapture",
            chargeAmount: {
                amount: "5",
                currencyCode: "EUR"
                },
            softDescriptor: 'clig.ai: Cover Letter Charge',
            },
        storeId: 'amzn1.application-oa2-client.34d4c7ad3033465baec0b0b0a2faea49', // Make sure this is your actual store ID
    };

    // Generate signature for the payload
    const signature = testPayClient.generateButtonSignature(payload);

    // Return payload and signature
    return {
        statusCode: 200,
        headers: {
            "Access-Control-Allow-Origin": "https://www.clig.ai", // Adjust based on your CORS policy
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET", // Adjust if other HTTP methods are used
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            message: "Amazon Pay payload and signature generated successfully.",
            payload: payload,
            signature: signature,
        }),
    };
}
