import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

/**
 * Register the Metro/Tunnel service worker after load so it never competes
 * with first paint or with the live socket handshake. Registration failure
 * (private browsing, unsupported browsers) is non-fatal.
 */
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Offline PWA is progressive enhancement; live mode still works.
    });
  });
}
