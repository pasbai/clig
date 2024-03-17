import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import { Amplify, Authenticator } from 'aws-amplify';
// check if needed import { fetchAuthSession, getCurrentUser } from 'aws-amplify/auth';
import config from './aws-exports';
import '@aws-amplify/ui-react/styles.css';
import PrivacyPolicy from './components/PrivacyPolicy';


Amplify.configure(config);

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [user, setUser] = useState(null);

// Current user check
useEffect(() => {
  checkCurrentUser();
}, []);

const checkCurrentUser = async () => {
  try {
    const currentUser = await Auth.currentAuthenticatedUser();
    setUser(currentUser);
  } catch (error) {
    console.log('Not signed in', error);
    setUser(null);
  }
};

const handleSignOut = async () => {
  try {
    await Auth.signOut();
    setUser(null);
    setShowModal(false); // Optionally close the modal on sign out
  } catch (error) {
    console.error('Error signing out: ', error);
  }
};

// Add state to manage polling
  const [isPolling, setIsPolling] = useState(false);
  
  // Toggle expanded description
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };

  // Function to handle form submission for cover letter generation
  const handleFormSubmit = async (formData) => {
    if (!user) {
      setShowModal(true); // Show login/register modal if user is not logged in
      return;
    }
    setIsLoading(true);
    setError('');
    setCoverLetter('');

    try {
      const session = await Auth.currentSession();
      const idToken = session.getIdToken().getJwtToken();
      
      const response = await fetch(`${process.env.REACT_APP_API_URL}/generate-cover-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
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
  }

// Polling for cover letter retrieval
useEffect(() => {
  if (isPolling) {
    const intervalId = setInterval(async () => {
      try {
        const session = await Auth.currentSession();
        const idToken = session.getIdToken().getJwtToken();
        
        const response = await fetch(`${process.env.REACT_APP_API_URL}/retrieve-cover-letter`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${idToken}`
          },
        });

        if (response.ok) {
          const { coverLetter } = await response.json();
          if (coverLetter) {
            setCoverLetter(coverLetter);
            setIsPolling(false); // Stop polling once cover letter is retrieved
          }
        } else {
          // Handle non-OK response
          console.error('Polling response was not OK');
        }
      } catch (error) {
        console.error('Polling error:', error);
        setIsPolling(false); // Stop polling on error
      }
    }, 5000); // Adjust polling interval as needed

    return () => clearInterval(intervalId); // Cleanup interval on component unmount or polling stop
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