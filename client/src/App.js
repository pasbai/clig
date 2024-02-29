import React, { useState, useEffect } from 'react';
import './App.css';
import InputForm from './components/InputForm';
import RegistrationForm from './components/RegistrationForm';
import LoginForm from './components/LoginForm'; // Ensure you have this component
import Modal from './components/Modal';

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/auth/verify`, {
          credentials: 'include',
        });
        if (response.ok) {
          const { isLoggedIn, email } = await response.json();
          setIsLoggedIn(isLoggedIn);
          if (isLoggedIn) {
            setUserEmail(email);
          }
        }
      } catch (error) {
        console.error('Session verification error:', error);
      }
    };

    checkUserSession();
  }, []);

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

  return (
    <div className="App">
      <div className="header">
        {!isLoggedIn ? (
          <button className="registerButton" onClick={() => setShowModal(true)}>Register/Login</button>
        ) : (
          <>
            <span>{userEmail}</span>
            <button className="logoutButton" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {!isLoggedIn ? <LoginForm onLoginSuccess={(email) => {
            setIsLoggedIn(true);
            setUserEmail(email);
            setShowModal(false);
          }} /> : <RegistrationForm />}
        </Modal>
      )}
      <img src={`${process.env.PUBLIC_URL}/icons/icon-512x512.png`} alt="CLIG Logo" className="App-logo" />
      <InputForm onSubmit={handleFormSubmit} />
      {isLoading && <p>Loading...</p>}
      {error && <p className='error'>{error}</p>}
      {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
    </div>
  );
};

export default App;
