import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    // Check if the user is logged in when the app loads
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
    <Router>
      <div className="App">
        <div className="header">
          {!isLoggedIn ? (
            <button onClick={() => {/* toggle modal for login or registration */}}>Register/Login</button>
          ) : (
            <>
              <span>{userEmail}</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
        {/* Modal logic for registration/login could go here */}
        <Switch>
          <Route path="/request-password-reset">
            {isLoggedIn ? <Redirect to="/" /> : <PasswordResetRequestForm />}
          </Route>
          <Route path="/reset-password">
            {isLoggedIn ? <Redirect to="/" /> : <PasswordResetForm />}
          </Route>
          <Route exact path="/">
            {/* Your main page content */}
            <InputForm onSubmit={handleFormSubmit} />
            {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
          </Route>
          {/* Add other routes as needed */}
        </Switch>
        {isLoading && <p>Loading...</p>}
        {error && <p className='error'>{error}</p>}
      </div>
    </Router>
  );
};

export default App;