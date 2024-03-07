import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const [verificationStatus, setVerificationStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      if (!token) {
        setVerificationStatus('No verification token provided.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/verify-email?token=${encodeURIComponent(token)}`, {
          method: 'GET', // Assuming GET request is expected by your backend
        });

        if (response.ok) {
          const data = await response.json();
          setVerificationStatus(data.message || 'Email verification successful.');
        } else {
          const errorData = await response.json();
          setVerificationStatus(errorData.message || 'Failed to verify email.');
        }
      } catch (error) {
        console.error('Email verification error:', error);
        setVerificationStatus('An unexpected error occurred during email verification.');
      } finally {
        setLoading(false);
      }
    };

    verifyEmail();
  }, [searchParams]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h2>Email Verification</h2>
      <p>{verificationStatus}</p>
    </div>
  );
};

export default EmailVerification;
