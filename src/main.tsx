import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

// Bundled locally for reliability + no third-party CDN request on first paint.
import 'bootstrap-icons/font/bootstrap-icons.css';

// Pure Tailwind CSS v4 & Modern Design System (all styles migrated here)
import './styles/tailwind.css';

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
