import { useEffect, useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import jwt_decode from 'jwt-decode';
import { useInRouterContext } from 'react-router-dom';

const useUserSession = () => {
  const [user, setUser] = useState(null);
  const [hasPaid, setHasPaid] = useState(false);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const session = await fetchAuthSession();
        if (session && session.tokens && session.tokens.idToken) {
          const idToken = session.tokens.idToken.toString();
          const decoded = jwt_decode(idToken); // Decode the JWT
          const userEmail = decoded.email; // Extract email from decoded token
          setUser(userEmail); // Set the user state to the email
          const hasPaidAttribute = decoded['custom:paid'] === 'true'; // Assuming 'custom:paid' is a custom attribute
          setHasPaid(hasPaidAttribute);
        } else {
          setUser(null);
          setHasPaid(false);
        }
      } catch (error) {
        console.error('Error fetching auth session:', error);
        setUser(null);
        setHasPaid(false);
      }
    };

    checkUserSession();
  }, []);

  return { user, hasPaid };
};

export default useUserSession;
