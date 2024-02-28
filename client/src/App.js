import React, { useState } from 'react';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import InputForm from './components/InputForm';
import RegistrationForm from './components/RegistrationForm';

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');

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

  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/register" element={<RegistrationForm />} />
          <Route path="/" element={
            <>
              <InputForm onSubmit={handleFormSubmit} />
              {isLoading && <p>Loading...</p>}
              {error && <p className='error'>{error}</p>}
              {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
