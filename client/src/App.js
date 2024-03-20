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
  const [user, setUser] = useState(null);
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
  
  // // Check user log in
  // useEffect(() => {
  //   checkUser();
  // }, []);

  // async function checkUser() {
  //   try {
  //     const AuthModule = await import('aws-amplify').then(module => module.Auth);
  //     const userData = await Auth?.currentAuthenticatedUser?();
  //     setUser(userData);
  //   } catch {
  //     setUser(null);
  //   }
  // }

  const handleSignOut = async () => {
    try {
      await Auth.signOut();
      setUser(null);
      setShowModal(false);
    } catch (error) {
      console.error('Error signing out: ', error);
    }
  };

  // // Payment and generateCoverLetter
  // const handlePaymentAndGenerateCoverLetter = async (formData) => {
  //   setIsLoading(true);
  //   setError('');
  //   setCoverLetter('');

  //   try {
  //     const session = await Auth.currentSession();
  //     const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();

  //     const response = await fetch(`${process.env.REACT_APP_API_URL}/generate-cover-letter`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Authorization': `Bearer ${idToken}`,
  //       },
  //       credentials: 'include',
  //       body: JSON.stringify(formData),
  //     });

  //     if (response.status === 202) {
  //       setIsPolling(true);
  //     } else if (response.ok) {
  //       const result = await response.json();
  //       setCoverLetter(result.coverLetter);
  //     } else {
  //       throw new Error('Failed to generate the cover letter.');
  //     }
  //   } catch (error) {
  //     setError(error.message || 'An unexpected error occurred.');
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // generateCoverLetter POST method
  const generateCoverLetter = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');

    try {
      const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();

      const response = await fetch(`https://5eosma0fe0.execute-api.us-east-1.amazonaws.com/clig/generate-cover-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (response.status === 202) {
        // Response indicates request is accepted and being processed, start polling
        setIsPolling(true);
      } else if (response.ok) {
        // Direct response handling
        const result = await response.json();
        setCoverLetter(result.coverLetter);
      } else {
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


// Fetch cover letter
useEffect(() => {
  // Define the function to fetch the cover letter
  const fetchCoverLetter = async () => {
    setIsLoading(true); // Start loading
    try {
      // Attempt to retrieve the user's ID token for authentication
      const idToken = (await fetchAuthSession()).tokens?.idToken?.toString();
      
      // Make the request to retrieve the cover letter
      const response = await fetch(`https://5eosma0fe0.execute-api.us-east-1.amazonaws.com/clig/generate-cover-letter`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${idToken}`,
        },
      });

      // If the response is not okay, throw an error
      if (!response.ok) throw new Error('Failed to fetch the cover letter');

      // Parse the response data
      const data = await response.json();

      // If data exists and contains the cover letter content, update state
      if(data && data.content){
        setCoverLetter(data.content); // Update the cover letter state
        setIsPolling(false); // Stop polling as the cover letter has been retrieved
      } else {
        // Log or handle the case where no cover letter is found yet
        console.log('Still waiting for the cover letter...');
      }
    } catch (err) {
      // Log the error and update state to reflect the error condition
      console.error('Error fetching cover letter:', err);
      setError('Failed to retrieve the cover letter. Please try again.');
      setIsPolling(false); // Consider stopping polling on error
    } finally {
      setIsLoading(false); // Stop loading irrespective of the outcome
    }
  };

  // Set up the polling mechanism if polling is enabled
  let interval = null;
  if (isPolling) {
    interval = setInterval(fetchCoverLetter, 5000); // Check every 5 seconds
  }

  // Clean up function to clear the interval when the component unmounts or polling stops
  return () => clearInterval(interval);
}, [isPolling]); // Depend on isPolling to restart the effect if polling status changes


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
            {user ? (
            <button onClick={handleSignOut} className="registerButton">Sign Out</button>
          ) : (
            <button onClick={() => setShowModal(true)} className="registerButton">Login / Register</button>
          )}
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
        <Route path="/" element={<InputForm onSubmit={generateCoverLetter} />} />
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
