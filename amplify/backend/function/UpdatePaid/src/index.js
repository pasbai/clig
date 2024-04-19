const aws = require('aws-sdk');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cognito = new aws.CognitoIdentityServiceProvider();

exports.handler = async (event) => {
    const sig = event.headers['Stripe-Signature'];

    try {
        const stripeEvent = stripe.webhooks.constructEvent(event.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        const userId = stripeEvent.data.object.metadata.userId; // Ensure this metadata field is being set correctly during payment initiation

        // Determine the new status based on the event type
        const newStatus = stripeEvent.type === 'checkout.session.completed' ? 'true' : 'false';

        // Update Cognito based on the event type
        await cognito.adminUpdateUserAttributes({
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: userId,
            UserAttributes: [{
                Name: 'custom:paid',
                Value: newStatus
            }]
        }).promise();

        return { statusCode: 200, body: `Payment status updated to ${newStatus}` };
    } catch (err) {
        console.error(`Error processing webhook: ${err.message}`);
        return { statusCode: 400, body: `Webhook Error: ${err.message}` };
    }
};
