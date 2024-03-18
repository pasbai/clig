import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import { Amplify } from 'aws-amplify';
import { Authenticator, withAuthenticator } from '@aws-amplify/ui-react';
import awsExports from './aws-exports';
import '@aws-amplify/ui-react/styles.css';
import PrivacyPolicy from './components/PrivacyPolicy';
import { fetchAuthSession } from 'aws-amplify/auth';


Amplify.configure(awsExports);

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  
// Add state to manage polling
  const [isPolling, setIsPolling] = useState(false);
  
  // Toggle expanded description
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };
  

  // Current session
  async function currentSession() {
    try {
      const { accessToken, idToken } = (await fetchAuthSession()).tokens ?? {};
    } catch (err) {
      console.log(err);
    }
  }

  async function fetchUserId() {
    try {
      const sessionInfo = await fetchAuthSession();
      const userId = sessionInfo.userSub; // This is the Cognito User Pool user's unique identifier
      console.log(`User ID: ${userId}`);
      return userId;
    } catch (error) {
      console.error("Error fetching user ID:", error);
      return null;
    }
  }
  
  // Function to handle form submission for cover letter generation
  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');
  
    try {
      // Fetch the current session and extract tokens correctly
      const sessionInfo = await fetchAuthSession();
      const idToken = sessionInfo?.idToken?.jwtToken; // Correctly accessing the JWT token
  
      if (!idToken) {
        throw new Error("User session is not available.");
      }
  
      const response = await fetch(`${process.env.REACT_APP_API_URL}/generate-cover-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`, // Correctly using the JWT token
        },
        body: JSON.stringify(formData),
      });
  
      if (response.status === 202) {
        // Response indicates request is accepted and being processed, start polling
        setIsPolling(true);
      } else if (!response.ok) {
        // Handle other non-ok responses
        const errorResponse = await response.json();
        throw new Error(errorResponse.message || 'There was an error generating the cover letter.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  

// Polling for cover letter retrieval
useEffect(() => {
  let isMounted = true; // To avoid setting state on an unmounted component

  if (isPolling) {
    const intervalId = setInterval(async () => {
      try {
        const sessionInfo = await fetchAuthSession();
        const { idToken } = sessionInfo.tokens ?? {};
        if (!idToken || !isMounted) {
          throw new Error("User session or token is not available.");
        }

        const response = await fetch(`${process.env.REACT_APP_API_URL}/retrieve-cover-letter`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${idToken.jwtToken}` // Use the JWT token
          },
        });

        if (response.ok) {
          const { coverLetter } = await response.json();
          if (coverLetter && isMounted) {
            setCoverLetter(coverLetter);
            setIsPolling(false); // Stop polling once cover letter is retrieved
          }
        } else {
          // Handle non-OK response
          console.error('Polling response was not OK');
        }
      } catch (error) {
        console.error('Polling error:', error);
        if (isMounted) {
          setIsPolling(false); // Stop polling on error
        }
      }
    }, 5000); // Adjust polling interval as needed

    return () => {
      isMounted = false;
      clearInterval(intervalId); // Cleanup interval on component unmount or polling stop
    };
  }
}, [isPolling]);

  // Copy cover letter to clipboard maybe convert to function?
  const copyToClipboard = text => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess("Cover letter copied to clipboard!");
      setTimeout(() => setCopySuccess(''), 3000); // Clear message after 3 seconds
    }, err => {
      console.error('Could not copy text: ', err);
      setCopySuccess("Failed to copy to clipboard.");
      setTimeout(() => setCopySuccess(''), 3000); // Clear message after 3 seconds
    });
  };

  // Toggle function for displaying the Privacy Policy modal
  const togglePrivacyPolicy = () => {
    setShowPrivacyPolicy(!showPrivacyPolicy);
  };

  return (
        <Router>
          <div className="App">
            <header className="header">
              <button onClick={() => setShowModal(true)} className="registerButton">
                Login / Register
              </button>
          </header>
          {showModal && (
            <Modal onClose={() => setShowModal(false)}>
              <Authenticator>
                {({ signOut, user }) => (
                  <>
                    <h1>Welcome, {user.username}</h1>
                    <button onClick={() => { signOut(); setShowModal(false); }}>Sign Out</button>
                  </>
                )}
              </Authenticator>
              <button onClick={() => setShowModal(false)} className="modal-close-button">Close</button>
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
      <button onClick={toggleDescription} className="App-link read-more-button">
        {isExpanded ? 'Read Less' : 'Read More'}
      </button>
      {isExpanded && (
        <div className="full-description">
          <p>Our AI delves deep into your documents, highlighting your qualifications and aligning your strengths with job requirements. It crafts a personalized draft by integrating crucial keywords and reflecting your unique story. With clig.ai, transform your job application process and ensure your cover letter captures the essence of who you are, making you a memorable candidate. Embrace the future of job applications with clig.ai and focus on what's important: landing your dream job.</p>
        </div>
      )}
    </div>

        <Routes>
          <Route path="/" element={<InputForm onSubmit={handleFormSubmit} />} /> 
        </Routes>

        {isLoading && <div className="loading">Loading...this make take a minute or two</div>}
        {error && <div className='error'>{error}</div>}
        {coverLetter && (
          <div className='cover-letter'>
            <p>{coverLetter}</p>
            <button onClick={() => copyToClipboard(coverLetter)} className="App-link">Copy to Clipboard</button>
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
