/* Amplify Params - DO NOT EDIT
	API_CLIGAPI_APIID
	API_CLIGAPI_APINAME
	AUTH_CLIG_USERPOOLID
	ENV
	REGION
Amplify Params - DO NOT EDIT */

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
const aws = require('aws-sdk');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
    const { amount, description } = JSON.parse(event.body); // check this
    const userId = event.requestContext.authorizer.claims.sub;

    try {
        const session = await stripe.checkout.sessions.create({
          success_url: `https://www.clig.ai/payment-success?session_id=${session.id}`, // Correctly interpolate session ID
          cancel_url: 'https://www.clig.ai',
          payment_method_types: ['card'],
          line_items: [
            {
              price: 'price_1P4fN4P4Dzwe5SxYOIFdcrk7',
              quantity: 1,
            },
          ],
          mode: 'payment',
          metadata: { userId },
        });

        return {
            statusCode: 200,
            body: JSON.stringify({ sessionId: session.id }),
        };
    } catch (err) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message }),
        };
    }
};
