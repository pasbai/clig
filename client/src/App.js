import React, { useState } from 'react';
import InputForm from './components/InputForm';
import './App.css';

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');

    // Client-side validation for empty fields
    if (!formData.cvText.trim() || !formData.jobDesc.trim()) {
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
        const errorResponse = await response.json(); // Assuming the server sends back a JSON with error details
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

  return (
    <div className="App">
      <img src={`${process.env.PUBLIC_URL}/icons/icon-512x512.png`} alt="CLIG Logo" className="App-logo" />
      <InputForm onSubmit={handleFormSubmit} />
  
      {isLoading && <p>Loading...</p>}
      {error && <p className='error'>{error}</p>}
      {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
    </div>
  );  
};

export default App;
