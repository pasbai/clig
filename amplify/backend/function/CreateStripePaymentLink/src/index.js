

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */


const stripe = require('stripe')('pk_live_51P1lNLP4Dzwe5SxYlzD58RLAMT0xnTn4J8nvIJSHFsWWJECv1S8gX5FiB4dziGfS8wcEBoTBkvVVfooCxvcqJq1z001T4MWJ7N');

exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.claims.sub;
    const paymentLink = await stripe.paymentLinks.create({
      line_items: [{price: 'YOUR_PRICE_ID', quantity: 1}],
      metadata: {userIdToken},
    });
    return {
      statusCode: 200,
      body: JSON.stringify({url: paymentLink.url}),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({error: error.message}),
    };
  }
};


// // Default for help
//     console.log(`EVENT: ${JSON.stringify(event)}`);
//     return {
//         statusCode: 200,
//     //  Uncomment below to enable CORS requests
//     //  headers: {
//     //      "Access-Control-Allow-Origin": "*",
//     //      "Access-Control-Allow-Headers": "*"
//     //  },
//         body: JSON.stringify('Hello from Lambda!'),
//     };
// };

// // From Stripe documentation
// // This is your test secret API key.
// const express = require('express');
// const app = express();
// app.use(express.static('public'));

// const YOUR_DOMAIN = 'http://localhost:4242';

// app.post('/create-checkout-session', async (req, res) => {
//   const session = await stripe.checkout.sessions.create({
//     line_items: [
//       {
//         // Provide the exact Price ID (for example, pr_1234) of the product you want to sell
//         price: '{{PRICE_ID}}',
//         quantity: 1,
//       },
//     ],
//     mode: 'payment',
//     success_url: `${YOUR_DOMAIN}?success=true`,
//     cancel_url: `${YOUR_DOMAIN}?canceled=true`,
//     automatic_tax: {enabled: true},
//   });

//   res.redirect(303, session.url);
// });

// app.listen(4242, () => console.log('Running on port 4242'));