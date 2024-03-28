import React, { useEffect } from 'react';

const AmazonPayButton = ({ payload, signature }) => {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://static-eu.payments-amazon.com/checkout.js';
    script.async = true;
    script.onload = () => renderAmazonPayButton();
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const renderAmazonPayButton = () => {
    window.amazon.Pay.renderButton('#amazon-pay-button', {
      // Your configuration here
      merchantId: 'your_merchant_id',
      publicKeyId: 'your_public_key_id',
      createCheckoutSessionConfig: {
        payloadJSON: payload, // Your generated payload
        signature: signature, // Signature for your payload
        // Other required configuration
      },
      // Additional configurations like button color, size etc.
    });
  };

  return <div id="amazon-pay-button" />;
};

export default AmazonPayButton;
