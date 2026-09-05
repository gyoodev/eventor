// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBS_VoNkxqNuxMMeJgMsVlroLIUjjQgBzw",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "eventor-gkdev.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "eventor-gkdev",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "eventor-gkdev.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "717296698206",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:717296698206:web:7556f0e121323f426b05cf",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-0QQ67BVQ5P"
};

// Initialize Firebase App (prevent multiple initializations)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Optional Analytics (only initialized if supported in browser environment)
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics not supported in this environment
  });
}

// Authentication, Firestore, and Storage instances
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
