import express from 'express';
import { body, validationResult } from 'express-validator';

const router = express.Router();

router.post('/generate-cover-letter', [
  // Validate and sanitize input fields
  body('cvText').trim().escape().notEmpty().withMessage('CV text is required.'),
  body('jobDesc').trim().escape().notEmpty().withMessage('Job description is required.')
], async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Return validation errors to the client
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const coverLetter = await generateLetter(req.body.cvText, req.body.jobDesc);
    res.json({ coverLetter });
  } catch (error) {
    console.error('Error:', error);
    // Respond with server error status and message
    res.status(500).send('An error occurred while generating the cover letter.');
  }
});

export default router;
