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
  
  // Function to handle successful login
const onLoginSuccess = (email) => {
  setIsLoggedIn(true);
  setUserEmail(email);
  setShowModal(false); // Assuming you want to close the modal on successful login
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
      credentials: 'include', // Necessary for cookies if you're using session authentication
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

return (
  <Router>
    <div className="App">
      <div className="header">
        {!isLoggedIn ? (
          <button onClick={() => setShowModal(true)}>Register/Login</button>
        ) : (
          <>
            <span>{userEmail}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
      {showModal && (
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
              <p>Already have an account? <button onClick={() => setModalContent('login')}>Login</button></p>
            ) : (
              <p>Need an account? <button onClick={() => setModalContent('register')}>Register</button></p>
            )}
          </div>
        </Modal>
      )}
      <div style={{ textAlign: 'center' }}>
  <img src={`${process.env.PUBLIC_URL}/icons/icon-512x512.png`} alt="CLIG Logo" style={{ maxWidth: '200px', margin: '20px auto' }} />
</div>
<div className="description">
  <h2>Introducing clig.ai: the ultimate cover letter intelligent generator.</h2>
  <p>clig.ai revolutionizes the job application process by harnessing the power of artificial intelligence to craft compelling cover letters tailored to your unique skills and the specific job requirements.</p>
  <p>Here's how it works: simply copy and paste your CV and the job description you're targeting into the text fields. clig.ai then meticulously analyzes both documents, extracting key information to generate a draft cover letter that highlights your strengths and aligns with the job's requirements.</p>
  <p>With clig.ai, you're not just another candidate – you're a standout applicant with a compelling story to tell. Experience the future of job applications with clig.ai.</p>
</div>
      <Routes>
        <Route path="/request-password-reset" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetRequestForm />} />
        <Route path="/reset-password" element={isLoggedIn ? <Navigate to="/" /> : <PasswordResetForm />} />
        <Route path="/" element={<InputForm onSubmit={handleFormSubmit} />} />
      </Routes>
      {isLoading && <p>Loading...</p>}
      {error && <p className='error'>{error}</p>}
      {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
    </div>
  </Router>
);
};

export default App;