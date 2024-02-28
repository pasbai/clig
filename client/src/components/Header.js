import React from 'react';

const Header = ({ onRegisterClick }) => {
  return (
    <header className="App-header">
      <button onClick={onRegisterClick}>Register</button>
    </header>
  );
};

export default Header;
