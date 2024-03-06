import React, { useState } from 'react';
import './InputForm.css'; // Import your CSS file

const InputForm = ({ onSubmit }) => {
  const [cvText, setCvText] = useState('');
  const [jobDesc, setJobDesc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ cvText, jobDesc });
  };

return (
  <form onSubmit={handleSubmit} className="input-form">
    <div className="input-group">
      <label htmlFor="cvText">CV Text:</label>
      <textarea
        id="cvText"
        className="wide-input"
        value={cvText}
        onChange={(e) => setCvText(e.target.value)}
        placeholder="CV Text"
        required
      />
    </div>
    <div className="input-group">
      <label htmlFor="jobDesc">Job Description:</label>
      <textarea
        id="jobDesc"
        className="wide-input"
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
        placeholder="Job Description"
        required
      />
    </div>
    <button type="submit" className="generate-button">Generate Cover Letter</button>
  </form>
);
};

export default InputForm;
