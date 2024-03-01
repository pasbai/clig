import jwt from 'jsonwebtoken';
import crypto from 'crypto'; // For generating secure random tokens

// Existing function to generate authentication tokens
export const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Generate a secure reset token
export const generateResetToken = () => {
    return crypto.randomBytes(20).toString('hex');
};

// Save reset token to the database (pseudo-code, adjust to your DB logic)
export const saveResetToken = async (userId, token) => {
    // Your logic to save the token, e.g., in the user's record in the database
    // This might include setting the token and an expiration time
};

// Verify the reset token's validity (pseudo-code, adjust to your DB logic)
export const verifyResetToken = async (token) => {
    // Your logic to verify the token, e.g., checking it exists for a user and hasn't expired
    // Return user ID if valid, null or false if not
};
