// const aws = require('aws-sdk');
// const stripe = require('stripe')(process.env.REACT_APP_STRIPE_KEY);

// exports.handler = async (event) => {
//     const { amount, description } = JSON.parse(event.body); // Make sure to handle the parsing safely
//     const userId = event.requestContext.authorizer.claims.sub;

//     try {
//         const session = await stripe.checkout.sessions.create({
//           success_url: `https://www.clig.ai/payment-success?session_id={CHECKOUT_SESSION_ID}`,
//           cancel_url: 'https://www.clig.ai',
//           payment_method_types: ['card'],
//           line_items: [
//             {
//               price: 'price_1P4fN4P4Dzwe5SxYOIFdcrk7',
//               quantity: 1,
//             },
//           ],
//           mode: 'payment',
//           metadata: { userId },
//         });

//         return {
//             statusCode: 200,
//             body: JSON.stringify({ sessionId: session.id }),
//         };
//     } catch (err) {
//         console.error('Error creating Stripe checkout session:', err);
//         return {
//             statusCode: 500,
//             body: JSON.stringify({ error: err.message }),
//         };
//     }
// };
