/* Amplify Params - DO NOT EDIT
	ENV
	REGION
	API_CLIGAPI_APINAME
	API_CLIGAPI_APIID
	AUTH_CLIG_USERPOOLID
	publicKeyId
	region
	sandbox
	storeId
Amplify Params - DO NOT EDIT */
import { AmazonPayClient } from '@amazonpay/amazon-pay-api-sdk-nodejs';
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

const region = process.env.region; // Make sure to set this as an environment variable

const secret_name = "amazonTest";
const client = new SecretsManagerClient({
  region: "us-east-1",
});

let response;

try {
response = await client.send(
new GetSecretValueCommand({
SecretId: secret_name,
VersionStage: "AWSCURRENT", // VersionStage defaults to AWSCURRENT if unspecified
    })
);
} catch (error) {
// For a list of exceptions thrown, see
// https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_GetSecretValue.html
throw error;
}

const secret = response.SecretString;

exports.handler = async (event) => {

    // Configure Amazon Pay Client
    const config = {
        publicKeyId: process.env.publicKeyId,
        privateKey: secret,
        region: process.env.region,
        sandbox: process.env.sandbox === 'true',
        algorithm: 'AMZN-PAY-RSASSA-PSS-V2'
    };
    const amazonPayClient = new AmazonPayClient(config);

    const payload = {
        chargeAmount: {
            amount: "5.00",
            currencyCode: "EUR"
        },
        webCheckoutDetails: {
          checkoutReviewReturnUrl: 'https://www.clig.ai' //Check
        },
        storeId: process.env.storeId,
        scopes: ["name", "email"] // As per your requirement to only need name and email
      };
    
      const signature = amazonPayClient.generateButtonSignature(payload);
    
      return {
        statusCode: 200,
        body: JSON.stringify({
          payload: JSON.stringify(payload), // Stringify the payload since it's an object
          signature: signature // Assuming 'signature' is already a string
        }),
    };
};
    