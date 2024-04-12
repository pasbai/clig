

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
    const { amount, description } = JSON.parse(event.body);
    const userId = event.requestContext.authorizer.claims.sub;

    try {
        const session = await stripe.checkout.sessions.create({
          success_url: 'https://www.clig.ai',
          line_items: [
            {
              price: 'price_1P4ezXP4Dzwe5SxYV2gZNhJb',
              quantity: 1,
              description: description,
              metadata: { userId },
            },
          ],
          mode: 'payment',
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
