import jwt from 'jsonwebtoken';
import crypto from 'crypto'; // For generating secure random tokens
import User from '../models/User.js';

// Existing function to generate authentication tokens
export const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Generate a secure reset token
export const generateResetToken = () => {
    return crypto.randomBytes(20).toString('hex');
};

// Save reset token to the database
export const saveResetToken = async (userId, token) => {
    const expirationTime = Date.now() + 3600000; // 1 hour from now
    try {
        await User.findByIdAndUpdate(userId, {
            resetPasswordToken: token,
            resetPasswordExpires: expirationTime,
        });
    } catch (error) {
        console.error('Error saving reset token:', error);
        throw new Error('Error saving reset token');
    }
};


// Verify the reset token's validity
export const verifyResetToken = async (token) => {
    try {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }, // Checks that the token is not expired
        });
        return user ? user._id : null; // Return user ID if valid, null if not
    } catch (error) {
        console.error('Error verifying reset token:', error);
        return null; // Return null in case of error
    }
};
