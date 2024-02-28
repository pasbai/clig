import React, { useState } from 'react';
import './App.css';
import { BrowserRouter as Router } from 'react-router-dom';
import Header from './components/Header';
import InputForm from './components/InputForm';
import RegistrationForm from './components/RegistrationForm';
import Modal from './componenents/Modal'

const App = () => {
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false); // State to control modal visibility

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

  const toggleModal = () => setShowModal(!showModal); // Function to toggle modal display

  
return (
  <div className="App">
    <Header onRegisterClick={() => setShowModal(true)} /> {/* Assuming you pass a prop to show modal */}
    {showModal && (
      <Modal onClose={() => setShowModal(false)}>
        <RegistrationForm />
      </Modal>
    )}
    <InputForm onSubmit={handleFormSubmit} />
        {isLoading && <p>Loading...</p>}
        {error && <p className='error'>{error}</p>}
        {coverLetter && <div className='cover-letter'><p>{coverLetter}</p></div>}
      </div>
      );
    };

export default App;
