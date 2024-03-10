import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Authenticator, useAuthenticator, withAuthenticator } from '@aws-amplify/ui-react';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import { Amplify } from 'aws-amplify';
import '@aws-amplify/ui-react/styles.css';
import config from './aws-exports';
import Auth from '@aws-amplify/auth';


Amplify.configure(config);

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [user, setUser] = useState<any>(null);

  // Toggle expanded description
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };

  // Check user logic
  useEffect(() => {
    // Define an async function inside useEffect
    async function checkUser() {
      try {
        const authUser = await Auth.currentAuthenticatedUser();
        setUser(authUser);
      } catch (error) {
        console.error('Error checking for authenticated user: ', error);
      }
    }
  
    // Call the async function
    checkUser();
  }, []); // The empty array ensures this effect runs only once after the initial render
  

  // Function to handle form submission for cover letter generation
const handleFormSubmit = async (formData) => {
  setIsLoading(true);
  setError('');
  setCoverLetter('');

    try {
    const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/generate-cover-letter`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
      credentials: 'include',
  });

    if (!user, !response.ok) {
      const errorResponse = await response.json();
      throw new Error(errorResponse.message || 'There was an error generating the cover letter.');
    }

    const result = await response.json();
    setCoverLetter(result.coverLetter);
  } catch (error) {
    console.error('Error:', error);
    setError(error.message || 'An unexpected error occurred.');
  } finally {
    setIsLoading(false);
  }
};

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

  return (
    <Router>
      <div className="App">
        <header className="header">
        {user ? (
            <button onClick={() => setShowModal(true)} className="registerButton">
              {user.username}
            </button>
          ) : (
            <button onClick={() => setShowModal(true)} className="registerButton">
              Login / Register
            </button>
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
      <p>3. Click the "Generate Cover Letter" button.</p>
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

        {isLoading && <div className="loading">Loading...</div>}
        {error && <div className='error'>{error}</div>}
        {coverLetter && (
          <div className='cover-letter'>
            <p>{coverLetter}</p>
            <button onClick={() => copyToClipboard(coverLetter)} className="App-link">Copy to Clipboard</button>
            {copySuccess && <p className="copy-success-message">{copySuccess}</p>} {/* Display copy success message */}
          </div>
        )}
      </div>
    </Router>
  );
};

export default withAuthenticator(App, { includeGreetings: true });
