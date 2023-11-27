const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Test route
app.get('/', (req, res) => {
  res.send('Hello from the server!');
});

// POST route to handle cover letter generation
app.post('/generate-cover-letter', (req, res) => {
  const { cvText, jobDesc } = req.body;
  console.log('Received CV Text:', cvText);
  console.log('Received Job Description:', jobDesc);

  // Placeholder for OpenAI API logic
  // Here you will call the OpenAI API and return the result

  res.send('Cover letter generation logic will be implemented here');
});

// Start the server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
