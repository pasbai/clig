import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header className="App-header">
      <Link to="/register" className="register-button">Register</Link> {/* Style .register-button as needed */}
    </header>
  );
};

export default Header;
