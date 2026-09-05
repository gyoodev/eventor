import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

// Bootstrap JS
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Custom SCSS Theme & Overrides
import './styles/main.scss';

// Initialize Firebase & Analytics
import './services/firebase';
import { storage } from './services/storageService';

// On initial deployment: auto-seed demo collections if empty and hydrate from Cloud Firestore
storage.syncWithFirestore();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
