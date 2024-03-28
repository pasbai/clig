import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import { Amplify } from 'aws-amplify';
// import { Hub } from 'aws-amplify/utils';
import amplifyconfig from './amplifyconfiguration.json';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import PrivacyPolicy from './components/PrivacyPolicy';
import { fetchAuthSession } from 'aws-amplify/auth';
import { ApiError, post, get } from 'aws-amplify/api';
// import AmazonPayButton from './AmazonPayButton';

Amplify.configure(amplifyconfig);

const App = () => {
  const [user, setUser] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
//   const [showAmazonPay, setShowAmazonPay] = useState(false); // State to control Amazon Pay button display
//   const [payload, setPayload] = useState(''); // Placeholder for payload
//   const [signature, setSignature] = useState(''); // Placeholder for signature

// Check if user is logged in
useEffect(() => {
  const checkUser = async () => {
    try {
      const session = await fetchAuthSession();
      const user = { idToken: session.tokens?.idToken?.toString() };
      if (user.idToken) {
        setUser(user);
        window.location.reload();
      }
    } catch (error) {
      console.error('Error fetching auth session:', error);
      setUser(null);
    }
  };

  checkUser();
}, []);

// // Hub for authentication events (sign-in, sign-out, etc.)
// // Use the useAuthState hook to subscribe to authentication state changes
// const { user, authState } = useAuthState(auth); 

// useEffect(() => {
//   const unsubscribe = authState.subscribe(state => {
//     switch(state) {
//       case 'signedIn':
//         console.log('User signed in');
//         checkUser();
//         break;

//       case 'signedOut': 
//         console.log('User signed out');
//         setUser(null);
//         break;
//     }
//   });

//   return () => unsubscribe();
// }, [authState]);

// // Show (Amazon pay) modal when clicking Generate Cover Letter
// const generateCoverLetter = async () => {
//   if (!user) {
//       setShowModal(true);
//       return;
//   }

// // Logic to fetch payload and signature from backend
// const fetchPayloadAndSignature = async () => {
//   try {
//       const response = await fetch('/api/amazon-pay-payload');
//       if (!response.ok) {
//           throw new Error('Network response was not ok');
//       }
//       const data = await response.json();
//       return data;
//   } catch (error) {
//       console.error("Error fetching payload and signature:", error);
//   }
// };

// const data = await fetchPayloadAndSignature();
//     if (data) {
//         // Assuming you have state setters for payload and signature
//         setPayload(data.payload);
//         setSignature(data.signature);
//         setShowAmazonPay(true);
//     } else {
//         console.error('Failed to fetch payload and signature for Amazon Pay');
//     }
// };

  // Toggle expanded description
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };

  // Use useEffect for polling
useEffect(() => {
  let interval;
  if (isPolling) {
    interval = setInterval(fetchCoverLetter, 5000);
  }
  return () => clearInterval(interval); // Cleanup
}, [isPolling]); // Dependency array

  // Signout
  async function handleSignOut() {
    try {
      await Auth.signOut();
      setUser(null);
      setShowModal(false);
    } catch (error) {
      console.error('Error signing out: ', error);
    }
  }

// POST Method
async function generateCoverLetter(formData) {
  if (!user) {
    setShowModal(true);
    return; // Exit early if not logged in
  }

  setIsLoading(true);
  setError('');
  setCoverLetter('');

  const idToken = user.idToken.toString(); // Check if toString() is needed here!!!
  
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

// GET Method
async function fetchCoverLetter() {
  setIsLoading(true);
  setError('');
  setCoverLetter('');

  const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();
  console.log(idToken);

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
    const str = await body.json();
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

        {!user && showModal &&(
            <Modal onClose={() => setShowModal(false)}>
              <Authenticator>
                {({ signOut, user }) => (
                  <>
                    <h1>Welcome, {user.username}</h1>
                    <button onClick={() => { signOut(); setShowModal(false); }} className="button">Sign Out</button>
                  </>
                )}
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

        {isLoading && <div className="loading">Loading...this make take a minute or two</div>}
        {error && <div className='error'>{error}</div>}
        {coverLetter && (
          <div className='cover-letter'>
            <button onClick={() => setCoverLetter(false)} className="button">Close</button>
            <p>{coverLetter}</p>
            <button onClick={() => copyToClipboard(coverLetter)} className="button">Copy to Clipboard</button>
            {copySuccess && <p className="copy-success-message">{copySuccess}</p>} {/* Display copy success message */}
          </div>
        )}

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
