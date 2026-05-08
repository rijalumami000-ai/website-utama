import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';
import ReactGA from 'react-ga4';

// Initialize Google Analytics with the Measurement ID
ReactGA.initialize('G-1Y6FP02G5N');

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
);