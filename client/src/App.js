import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import InputForm from './components/InputForm';
import Modal from './components/Modal';
import LoginForm from './components/LoginForm';
import RegistrationForm from './components/RegistrationForm';
import PasswordResetRequestForm from './components/PasswordResetRequestForm';
import PasswordResetForm from './components/PasswordResetForm';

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


  // Function to handle successful login
const onLoginSuccess = (email) => {
  setIsLoggedIn(true);
  setUserEmail(email);
  setShowModal(false); // Assuming you want to close the modal on successful login
};

// Set token in HttpOnly cookie with secure flag enabled in production
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Enable secure flag on production
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
};

// Function to handle successful registration
const toggleDescription = () => {
  setIsExpanded(!isExpanded);
};

  // Function to check user session
  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/auth/verify`, {
          credentials: 'include', // Necessary to include cookies
        });
        if (response.ok) {
          const data = await response.json();
          setIsLoggedIn(data.isLoggedIn);
          if (data.isLoggedIn) {
            setUserEmail(data.email); // Assuming the backend sends back the email
          }
        }
      } catch (error) {
        console.error('Session verification error:', error);
      }
    };

    verifySession();
  }, []);

  // Function to handle logout
  const handleLogout = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (response.ok) {
        setIsLoggedIn(false);
        setUserEmail('');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  //Function to generate cover letter
const handleFormSubmit = async (formData) => {
  setIsLoading(true);
  setError('');
  setCoverLetter('');

  try {
    const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/generate-cover-letter`, {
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
      {!isLoggedIn ? (
        <button onClick={() => setShowModal(true)} className="registerButton">Register/Login</button>
      ) : (
        <div>
          <span>{userEmail}</span>
          <button onClick={handleLogout} className="registerButton">Logout</button>
        </div>
      )}
    </header>
    {showModal && (
      <div className="modal-backdrop">
        <div className="modal-content">
          <Modal onClose={() => setShowModal(false)}>
            {modalContent === 'register' ? (
              <RegistrationForm onLoginSuccess={(email) => {
                setIsLoggedIn(true);
                setUserEmail(email);
                setShowModal(false);
              }} />
            ) : (
              <LoginForm onLoginSuccess={(email) => {
                setIsLoggedIn(true);
                setUserEmail(email);
                setShowModal(false);
              }} />
            )}
            <div style={{ marginTop: '10px' }}>
              {modalContent === 'register' ? (
                <p>Already have an account? <button onClick={() => setModalContent('login')} className="App-link">Login</button></p>
              ) : (
                <p>Need an account? <button onClick={() => setModalContent('register')} className="App-link">Register</button></p>
              )}
            </div>
          </Modal>
          <button onClick={() => setShowModal(false)} className="modal-close-button">Close</button>
        </div>
      </div>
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
      <Route path="/request-password-reset" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetRequestForm />} />
      <Route path="/reset-password" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetForm />} />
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