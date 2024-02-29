import React, { useState, useEffect } from 'react';
import './App.css';
import InputForm from './components/InputForm';
import RegistrationForm from './components/RegistrationForm';
import Modal from './components/Modal';

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if the user is logged in when the app loads
    const verifySession = async () => {
      try {
        const response = await fetch('http://localhost:3001/auth/verify', {
          credentials: 'include', // Necessary to include cookies
        });
        if (response.ok) {
          const data = await response.json();
          setIsLoggedIn(data.isLoggedIn);
        }
      } catch (error) {
        console.error('Session verification error:', error);
      }
    };

    verifySession();
  }, []);

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');

    if(!formData.cvText.trim().length || !formData.jobDesc.trim().length){
      setError('Both CV text and job description fields are required.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/generate-cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Error: ${errorResponse.message || response.statusText}`);
      }

      const result = await response.json();
      setCoverLetter(result.coverLetter);
    } catch (error) {
      setError(error.message || 'There was an error generating the cover letter.');
      console.error('Error:', error);
    }

    setIsLoading(false);
  };

  // Function to toggle the modal's visibility
  const toggleModal = () => {
    setShowModal(!showModal);
  };

  return (
    <div className="App">
      <div className="header">
        <button className="registerButton" onClick={toggleModal}>Register</button>
      </div>
      {showModal && (
        <Modal onClose={toggleModal}>
          <RegistrationForm />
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
