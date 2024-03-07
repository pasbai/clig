import React, { useState } from 'react';

const LoginForm = ({ onLoginSuccess }) => { // Assuming you have an onLoginSuccess prop to handle successful login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState(''); // State to hold error message

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Basic validation example
    if (!email || !password) {
      setErrorMessage('Email and password are required'); // Set error message state
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for cookies
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorResponse = await response.json(); // Assuming the backend sends a JSON response with error message
        throw new Error(errorResponse.message || 'Login failed');
      }

      const result = await response.json(); // Assuming the backend sends a JSON response with login success data
      console.log('Login successful', result);
      onLoginSuccess(email); // Call onLoginSuccess prop function with the email
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage(error.message || 'An unexpected error occurred'); // Set error message state
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-field">
        <label htmlFor="email">Email:</label>
        <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="form-field">
        <label htmlFor="password">Password:</label>
        <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {errorMessage && <div className="error-message">{errorMessage}</div>} {/* Display error message */}
      <div className="form-field">
        <button type="submit">Login</button>
      </div>
    </form>
  );
  }
    
export default LoginForm;
