import React, { useState } from 'react';

const RegistrationForm = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState(''); // To display feedback to the user

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password // Assuming your API does not need the confirmPassword for registration
        }),
      });
      if (!response.ok) {
        // If server responds with an error status, throw an error
        const errorResponse = await response.json();
        throw new Error(errorResponse.message || 'Registration failed');
      }
      const result = await response.json();
      console.log('Registration successful:', result);
      setMessage('Registration successful. Please check your email to verify your account.');
      onLoginSuccess(formData.email); // If you need to perform actions on successful registration
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message); // Display error message to the user
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email:</label>
      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <label htmlFor="password">Password:</label>
      <input
        type="password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        required
      />
      {/* Confirm Password Input */}
      <label htmlFor="confirmPassword">Confirm Password:</label>
      <input
        type="password"
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
      />
      <button type="submit">Register</button>
      {error && <p className="error">{error}</p>} {/* Display error message here */}
      {message && <p>{message}</p>} {/* Display feedback message here */}
    </form>
  );
};

export default RegistrationForm;
