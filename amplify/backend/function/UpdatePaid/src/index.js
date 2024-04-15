const aws = require('aws-sdk');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cognito = new aws.CognitoIdentityServiceProvider();

exports.handler = async (event) => {
    const userId = event.requestContext.authorizer.claims.sub; // Ensure this is passed correctly
    const sig = event.headers['Stripe-Signature'];

    try {
        // Verify the webhook signature
        const stripeEvent = stripe.webhooks.constructEvent(event.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        const session = stripeEvent.data.object;
        const userId = session.metadata.userId;

        // Update Cognito based on the event type
        switch (stripeEvent.type) {
            case 'checkout.session.completed':
                // Handle successful checkout
                await updateUserPaidStatus(userId, 'true');
                return { statusCode: 200, body: 'Payment successful and Cognito updated' };

            case 'payment_intent.payment.failed':
            case 'charge.failed':
            case 'checkout.session.expired':
                // Handle failed payments
                await updateUserPaidStatus(userId, 'false');
                return { statusCode: 200, body: 'Payment failed and Cognito updated' };

            default:
                return { statusCode: 400, body: 'Unhandled event type' };
        }
    } catch (err) {
        console.error(`Error processing webhook: ${err.message}`);
        return { statusCode: 400, body: `Webhook Error: ${err.message}` };
    }
};

async function updateUserPaidStatus(userId, status) {
    // Update the user's 'paid' status in Cognito
    await cognito.adminUpdateUserAttributes({
        UserPoolId: process.env.COGNITO_USER_POOL_ID,
        Username: userId,
        UserAttributes: [{
            Name: 'custom:paid',
            Value: status
        }]
    }).promise();
}
