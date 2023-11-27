import React from 'react';
import InputForm from './components/InputForm';

const App = () => {
  const handleFormSubmit = (formData) => {
    console.log('Form Data:', formData);
    // Here you will later add the logic to send data to the backend
  };

  return (
    <div className="App">
      <h1>Cover Letter Generator</h1>
      <InputForm onSubmit={handleFormSubmit} />
    </div>
  );
};

export default App;
