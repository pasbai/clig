import React from 'react';

const renderModalContent = () => {
  switch(modalContent) {
    case 'register':
      return <RegistrationForm />;
    case 'login':
      return <LoginForm />;
    case 'auth':
      return renderAuthenticator();
    default:
      return <div>Content Not Found</div>;
  }
};


export default Modal;
