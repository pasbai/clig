import React, { useState } from 'react';
import InputForm from './components/InputForm';
import './App.css';
import logo from '/Users/patricksackmann/Cover Letter Generator/client/public/CLIG.png';


const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setCoverLetter('');

    try {
      const response = await fetch('http://localhost:3000/generate-cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const result = await response.json();
      setCoverLetter(result.coverLetter);
    } catch (error) {
      setError('There was an error generating the cover letter.');
      console.error('Error:', error);
    }

    setIsLoading(false);
  };

  return (
    <div className="App">
      <h1 className='App-title'>Cover Letter Generator</h1>
      <InputForm onSubmit={handleFormSubmit} />

      {isLoading && <p>Loading...</p>}
      {error && <p className='error'>{error}</p>}
      {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
    </div>
  );
};

export default App;
