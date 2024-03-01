import express from 'express';
import { body, validationResult } from 'express-validator';
import { generateLetter } from '../controllers/coverLetterController.js'; // Assuming you have a separate controller

const router = express.Router();

router.post('/generate-cover-letter', [
  body('cvText').trim().escape().notEmpty().withMessage('CV text is required.'),
  body('jobDesc').trim().escape().notEmpty().withMessage('Job description is required.')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const coverLetter = await generateLetter(req.body.cvText, req.body.jobDesc);
    res.json({ coverLetter });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).send('An error occurred while generating the cover letter.');
  }
});

export default router;
