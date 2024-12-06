// import React, { useEffect } from 'react';

// const StripeButton = () => {
//   useEffect(() => {
//     // This function will run when the component mounts
//     const script = document.createElement('script');
//     script.src = "https://js.stripe.com/v3/buy-button.js";
//     script.async = true;
//     document.body.appendChild(script);

//     return () => {
//       // This function will run when the component unmounts
//       document.body.removeChild(script);
//     }
//   }, []);

//   return (
//     <stripe-buy-button
//   buy-button-id="buy_btn_1PDsKRP4Dzwe5SxYxA3hPofK"
//   publishable-key="pk_test_51P1lNLP4Dzwe5SxYL90TfEo4PvQKh9MOLLvyFGlmHQfYkkiQ1iy5tsZo6E8mfhtdq8nAjCEi4GAgbHaLMCssaWmY00detGCtbY"
// >
// </stripe-buy-button>
//   );
// };

// export default StripeButton;
