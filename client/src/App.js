import React, { useState, useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import { useUser } from './UserContext';
import Modal from './components/Modal';
import { Amplify } from 'aws-amplify';
// import { Hub } from 'aws-amplify/utils';
import amplifyconfig from './amplifyconfiguration.json';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import PrivacyPolicy from './components/PrivacyPolicy';
import { fetchAuthSession, signIn, signOut } from 'aws-amplify/auth';
import { ApiError, post, get } from 'aws-amplify/api';

Amplify.configure(amplifyconfig);

const App = () => {
  const { user, setUser } = useUser();
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  // Toggle expanded description
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };

  // useEffect for polling
useEffect(() => {
  let interval;
  if (isPolling) {
    interval = setInterval(fetchCoverLetter, 1000);
  }
  return () => clearInterval(interval); // Cleanup
}, [isPolling]); // Dependency array

// // useEffect for Amazon Pay Button
// useEffect(() => {
//   if (user && user.idToken) {

//   const script = document.createElement('script');
//   script.src = 'https://static-eu.payments-amazon.com/checkout.js';
//   script.async = true;
//   script.onload = async () => {
//     fetchAmazonPaySignature().then(({ payload, signature }) => {
//       try {
//         window.amazon.Pay.renderButton('#AmazonPayButton', {
//         merchantId: process.env.merchantId,
//         publicKeyId: process.env.publicKeyId,
//         ledgerCurrency: 'EUR',             
//         checkoutLanguage: 'en_GB',
//         productType: 'PayOnly', // Since we are not shipping anything, PayOnly is used
//         placement: 'Home', // Adjust based on where the button is placed in your app
//         buttonColor: 'Gold',
//         createCheckoutSessionConfig: {                     
//           payload: payload, // String generated from your backend
//           signature: signature, // Signature generated from your backend
//           algorithm: 'AMZN-PAY-RSASSA-PSS-V2'
//         }
//       });
//     } catch (error) {
//       console.error('Error fetching Amazon Pay signature:', error);
//       // Handle error (e.g., display an error message)
//     }
//   }).catch(error => {
//     console.error('Error fetching Amazon Pay signature:', error);
//     // Handle fetch error
//   });
// };
// document.body.appendChild(script);

// return () => document.body.removeChild(script);
// } else {
// console.log('User not authenticated. Please log in to use Amazon Pay.');
// setError("Please log in or register to proceed with Amazon Pay.");
// }
// }, [user]); // Dependency on user state to re-run effect if user state changes

  // Signout
  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
    } catch (error) {
      console.error('Error signing out: ', error);
    }
  };


//   // GET Method Amazon Pay
// async function fetchAmazonPaySignature() {
//   setIsLoading(true);
//   setError('');

//   const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();
//   console.log(idToken);

//   if (!idToken) {
//     setShowModal(true);
//     setError("User is not authenticated.");
//     setIsLoading(false);
//     return; // Exit the function early
//   }

//   try {
//     const restOperation = await get({
//       apiName: 'cligAPI',
//       path: '/api/amazon-payload-signature',
//       options: {
//         body: payload, signature,

//       headers: {
//         'Authorization': `Bearer ${idToken}`
//       }
//     }
//     });
    
//     const { body } = await restOperation.response;
//     const payload = await body.payload;
//     const signature = await body.signature;

//     console.log('GET call succeeded: ', response);

// // Error
// } catch (e) {
//   console.log('GET call failed: ', JSON.parse(e.response.body));
// }
// }

// POST Method Generate Cover Letter
async function generateCoverLetter(formData) {
  if (!user) {
    setShowModal(true);
    return; // Exit early if not logged in
  }

  setIsLoading(true);
  setError('');
  setCoverLetter('');

  const idToken = user.idToken.toString(); // Check if toString() is needed here!!!
  console.log(idToken);

  if (!idToken) {
    setShowModal(true);
    setError("User is not authenticated.");
    setIsLoading(false);
    return; // Exit the function early
  }

  // If authenticated proceed
  try {
    const restOperation = await post({
      apiName: 'cligAPI',
      path: '/api/generate-cover-letter',
      options: {
        body: formData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` 
        }
      }
    });
  
// Body is in JSON format and includes a statusCode
const response = await restOperation.response;
console.log(response);

// Check if the operation is successfully initiated
if (response && response.statusCode === 202) {
  setIsPolling(true);
} else {
setError('Failed to generate cover letter. Please try again.');
setIsPolling(false);
}
} catch (error) {
  console.error('POST call failed: ', error);
  setError('Failed to generate cover letter. Please try again.');
  setIsPolling(false);
} finally {
  setIsLoading(false);
}
}

// GET Method Retrieve Cover Letter
async function fetchCoverLetter() {
  setIsLoading(true);
  setError('');
  setCoverLetter('');

  const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();

  try {
    const restOperation = await get({
      apiName: 'cligAPI',
      path: '/api/retrieve-cover-letter',
      options: {
      headers: {
        'Authorization': `Bearer ${idToken}`
      }
    }
    });
    
    const { body } = await restOperation.response;
    const str = await body.text();
    console.log("API response:", str);

// Check if the response includes the coverLetter property
    if (str) {
      setCoverLetter(str);
    } else {
      setError('Cover letter not found.');
    }
  } catch (error) {
    if (error instanceof ApiError && error.response) {
      const { statusCode, headers, body } = error.response;
      console.error(`Received ${statusCode} error response with payload: ${headers}`);
      setError('Failed to retrieve the cover letter. Please try again with correct details.');
    } else {
      console.error('GET call failed: ', error);
      setError('Failed to retrieve the cover letter. Please try again.');
    }
  } finally {
    setIsLoading(false);
    setIsPolling(false);
  }
}

  // Copy cover letter to clipboard
  function copyToClipboard(str) {
    navigator.clipboard.writeText(str).then(() => {
      setCopySuccess("Cover letter copied to clipboard!");
      setTimeout(() => setCopySuccess(''), 3000); // Clear message after 3 seconds
    }, err => {
      console.error('Could not copy text: ', err);
      setCopySuccess("Failed to copy to clipboard.");
      setTimeout(() => setCopySuccess(''), 3000); // Clear message after 3 seconds
    });
  }

  // Toggle function for displaying the Privacy Policy modal
  const togglePrivacyPolicy = () => {
    setShowPrivacyPolicy(!showPrivacyPolicy);
  };

  return (
        <Router>
          <div className="App">
            <header className="header">
            {user ? (
            <button onClick={handleSignOut} className="button">Sign Out</button>
          ) : (
            <button onClick={() => setShowModal(true)} className="button">Login / Register</button>
          )}
        </header>

        {showModal &&(
            <Modal onClose={() => setShowModal(false)}>
              <Authenticator>
              {({ signOut, user }) => {
        // Assume setUser from your context here triggers upon successful login
        if (user) {
          window.location.reload();
        }
        return (
          <>
            <h1>Welcome, {user?.username}</h1>
            <button onClick={() => { signOut(); setShowModal(false); }} className="button">Sign Out</button>
          </>
        );
      }}
    </Authenticator>
              <button onClick={() => setShowModal(false)} className="button">Close</button>
            </Modal>
          )}

          <div style={{ textAlign: 'center' }}>
        <img src={`${process.env.PUBLIC_URL}/icons/icon-512x512.png`} className="App-logo" alt="CLIG Logo" />
      </div>

<div className="description">
      <p>Discover clig.ai, your AI-powered assistant for crafting standout cover letters. Here's how to use it:</p>
      <p>1. Copy your CV and the job description. </p>
      <p>2. Paste them into the respective fields on clig.ai.</p>
      <p>3. Click the "Generate Cover Letter" button <strong>for a one-time fee of USD/EUR/CHF 5</strong>.</p>
      <button onClick={toggleDescription} className="button">
        {isExpanded ? 'Read Less' : 'Read More'}
      </button>
      {isExpanded && (
        <div className="full-description">
          <p>Our AI delves deep into your documents, highlighting your qualifications and aligning your strengths with job requirements. It crafts a personalized draft by integrating crucial keywords and reflecting your unique story. With clig.ai, transform your job application process and ensure your cover letter captures the essence of who you are, making you a memorable candidate. Embrace the future of job applications with clig.ai and focus on what's important: landing your dream job.</p>
        </div>
      )}
    </div>

      <Routes>
        <Route path="/" element={<InputForm onSubmit={generateCoverLetter} isUserLoggedIn={!!user} />} />
      </Routes>

        {isLoading && <div className='loading'>Loading...this make take a minute or two</div>}
        {error && <div className='error'>{error}</div>}
      {showModal &&(
      <Modal onClose={() => setShowModal(false)}>
        {coverLetter && (
          <div className='cover-letter'>
            <button onClick={() => setCoverLetter('')} className="button">Close</button>
            <h2>Your Cover Letter:</h2>
            <div>
              {coverLetter.split('\n\n').map((paragraph, index) => (
                // Using a div here to wrap each paragraph; React.Fragment is not necessary.
                <div key={index} style={{ marginBottom: '1em' }}>
                  {paragraph.split('\n').map((line, lineIndex) => (
                    // Using span with display block to effectively create line breaks within a paragraph
                    <span key={lineIndex} style={{ display: 'block', margin: '0 0 0.5em 0' }}>
                    {line}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <button onClick={() => copyToClipboard(coverLetter)} className="button">Copy to Clipboard</button>
            {copySuccess && <p className="copy-success-message">{copySuccess}</p>}
          </div>
        )}
        </Modal>
        )}
        {/* {user ? (
          <div id="AmazonPayButton" payload={payload} signature={signature} />
        ) : (
          <div className="error">Please Register or Login</div>
        )} */}
        <footer className="footer">
          <a href="#!" onClick={togglePrivacyPolicy}>Privacy Policy</a>
        </footer>

        {showPrivacyPolicy && (
          <Modal onClose={() => setShowPrivacyPolicy(false)}>
            <div>
              <PrivacyPolicy />
              <button onClick={() => setShowPrivacyPolicy(false)} className="privacy-policy-close-button">Close</button>
            </div>
          </Modal>
        )}
      </div>
    </Router>
  );
};

export default App;
