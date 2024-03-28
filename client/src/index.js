import React from 'react';
import ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { UserProvider } from './UserContext';

// Find the root element in your HTML
const container = document.getElementById('root');

// Use the createRoot API for React 18+
const root = createRoot(container);

// Render your App component to the DOM
ReactDOM.render(
  <React.StrictMode>
        <UserProvider>
    <App />
    </UserProvider>
  </React.StrictMode>,
    document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
