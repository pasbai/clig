import React, { useState } from 'react';

const InputForm = ({ onSubmit }) => {
  const [cvText, setCvText] = useState('');
  const [jobDesc, setJobDesc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ cvText, jobDesc });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="cvText">CV Text:</label>
        <textarea
          id="cvText"
          value={cvText}
          onChange={(e) => setCvText(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="jobDesc">Job Description:</label>
        <textarea
          id="jobDesc"
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
        />
      </div>
      <button type="submit">Generate Cover Letter</button>
    </form>
  );
};

export default InputForm;
