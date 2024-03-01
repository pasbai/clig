import React, { useState } from 'react';
// Import useNavigate from react-router-dom if you are using React Router for navigation
import { useNavigate } from 'react-router-dom';

const RegistrationForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [message, setMessage] = useState(''); // To display feedback to the user
  const navigate = useNavigate(); // For redirecting the user

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); // Reset message

    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        // If server responds with an error status, throw an error
        const errorResponse = await response.json();
        throw new Error(errorResponse.message || 'Registration failed');
      }
      const result = await response.json();
      console.log('Registration successful:', result);
      // Optionally, redirect to login page or display a success message
      setMessage('Registration successful. Please check your email to verify your account.');
      // Redirect user after successful registration, e.g., to the login page
      // navigate.push('/login');
    } catch (error) {
      console.error('Registration error:', error);
      setMessage(error.message); // Display error message to the user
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
      <button type="submit">Register</button>
      {message && <p>{message}</p>} {/* Display feedback message here */}
    </form>
  );
};

export default RegistrationForm;
