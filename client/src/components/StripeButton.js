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
//      <stripe-buy-button
//   buy-button-id="buy_btn_1P3utGP4Dzwe5SxYK3g0Qs0W"
//   publishable-key="pk_live_51P1lNLP4Dzwe5SxYlzD58RLAMT0xnTn4J8nvIJSHFsWWJECv1S8gX5FiB4dziGfS8wcEBoTBkvVVfooCxvcqJq1z001T4MWJ7N"
// >
// </stripe-buy-button>
//   );
// };

// export default StripeButton;
