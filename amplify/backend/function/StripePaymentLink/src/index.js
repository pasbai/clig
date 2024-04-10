

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);
    return {
        statusCode: 200,
    //  Uncomment below to enable CORS requests
    //  headers: {
    //      "Access-Control-Allow-Origin": "*",
    //      "Access-Control-Allow-Headers": "*"
    //  },
        body: JSON.stringify('Hello from Lambda!'),
    };
};

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  // Extract user's sub from the event or context, passed from your frontend
  const userSub = event.queryStringParameters.userSub;

  const paymentLink = await stripe.paymentLinks.create({
    line_items: [{price: 'your_price_id_here', quantity: 1}],
    metadata: {userSub: userSub},
    // additional configurations as needed
  });

  // Return the payment link URL to the frontend
  return {
    statusCode: 200,
    body: JSON.stringify({url: paymentLink.url}),
  };
};
