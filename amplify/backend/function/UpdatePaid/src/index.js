// const aws = require('aws-sdk');
// const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
// const cognito = new aws.CognitoIdentityServiceProvider();

// exports.handler = async (event) => {
//     const sig = event.headers['Stripe-Signature'];

//     try {
//         const stripeEvent = stripe.webhooks.constructEvent(event.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
//         const userId = event.requestContext.authorizer.claims.sub;
//         let newStatus = 'false';  // Default to false unless the specific event to set true is encountered

//         // Handle successful payment
//         if (stripeEvent.type === 'checkout.session.completed') {
//             newStatus = 'true';
//         }

//         // Update Cognito with the new status
//         await cognito.adminUpdateUserAttributes({
//             UserPoolId: process.env.COGNITO_USER_POOL_ID,
//             Username: userId,
//             UserAttributes: [{
//                 Name: 'custom:paid',
//                 Value: newStatus
//             }]
//         }).promise();

//         return { statusCode: 200, body: `Payment status updated to ${newStatus}` };

//     } catch (err) {
//         console.error(`Error processing webhook: ${err.message}`);
//         return { statusCode: 400, body: `Webhook Error: ${err.message}` };
//     }
// };
