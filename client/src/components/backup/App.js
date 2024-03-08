import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import LoginForm from './components/LoginForm';
import RegistrationForm from './components/RegistrationForm';
import PasswordResetRequestForm from './components/PasswordResetRequestForm';
import PasswordResetForm from './components/PasswordResetForm';
import { Amplify } from 'aws-amplify';
import config from './amplifyconfiguration.json';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { AuthState, onAuthUIStateChange } from '@aws-amplify/ui-components';
import { withAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import config from './amplifyconfiguration.json';

Amplify.configure(config);

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState('register');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [copySuccess, setCopySuccess] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [authState, setAuthState] = useState();
  const [user, setUser] = useState();

  // Function to toggle application description visibility
  const toggleDescription = () => {
    setIsExpanded(!isExpanded);
  };


  // AWS auth
  useEffect(() => {
    return onAuthUIStateChange((nextAuthState, authData) => {
      setAuthState(nextAuthState);
      setUser(authData);
    });
  }, []);

  const renderAuthenticator = () => (
    <Authenticator>
      {({ signOut, user }) => (
        <div>
          <h1>Hello, {user.username}</h1>
          <button onClick={signOut}>Sign Out</button>
        </div>
      )}
    </Authenticator>
  );

  // Function to show the authentication modal
  const showAuthModal = () => {
    setModalContent('auth');
    setShowModal(true);
  };


  // Function to handle successful login
const onLoginSuccess = (email) => {
  setIsLoggedIn(true);
  setUserEmail(email);
  setShowModal(false); // Close the modal on successful login
};

  // // Function to check user session
  // useEffect(() => {
  //   const verifySession = async () => {
  //     try {
  //       const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/verify`, {
  //         credentials: 'include', // Necessary to include cookies
  //       });
  //       if (response.ok) {
  //         const data = await response.json();
  //         setIsLoggedIn(data.isLoggedIn);
  //         if (data.isLoggedIn) {
  //           setUserEmail(data.email); // Backend sends back the email
  //         }
  //       } else {
  //         throw new Error('Failed to verify session');
  //       }
  //     } catch (error) {
  //       console.error('Session verification error:', error);
  //       // Here update the UI or state to reflect the error
  //       setError('Session verification failed. Please log in again.');
  //     }
  //   };
  
  //   verifySession();
  // }, []);

  // // Function to handle logout
  // const handleLogout = async () => {
  //   try {
  //     const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/logout`, {
  //       method: 'POST',
  //       credentials: 'include',
  //     });
  //     if (response.ok) {
  //       setIsLoggedIn(false);
  //       setUserEmail('');
  //     }
  //   } catch (error) {
  //     console.error('Logout error:', error);
  //   }
  // };

  //Function to generate cover letter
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

    if (!response.ok) {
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

//Function to copy to clipboard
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
        <button onClick={() => { setShowModal(true); setModalContent('auth'); }} className="registerButton">Login / Register</button>
      </header>

      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {modalContent === 'auth' ? (
            <Authenticator>
              {({ signOut, user }) => (
                <>
                  <h1>Welcome, {user.username}</h1>
                  <button onClick={signOut}>Sign Out</button>
                </>
              )}
            </Authenticator>
          ) : (
            // You can include other modal contents here if necessary
            <p>Additional modal content goes here.</p>
          )}
        </Modal>
      )}
    <div style={{ textAlign: 'center' }}>
      <img src={`${process.env.PUBLIC_URL}/icons/icon-512x512.png`} className="App-logo" alt="CLIG Logo" />
    </div>
    <div className="description">
      <p>Discover clig.ai, your AI-powered assistant for crafting standout cover letters. Here's how to use it:</p>
      <p>1. Copy your CV and the job description. </p>
      <p>2. Paste them into the respective fields on clig.ai.</p>
      <p>3. Paste them into the respective fields on clig.ai. </p>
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
      <Route path="/api/request-password-reset" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetRequestForm />} />
      <Route path="/api/reset-password" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetForm />} />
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
    }    
export default App;