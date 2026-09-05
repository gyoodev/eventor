// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyBS_VoNkxqNuxMMeJgMsVlroLIUjjQgBzw",
  authDomain: "eventor-gkdev.firebaseapp.com",
  projectId: "eventor-gkdev",
  storageBucket: "eventor-gkdev.firebasestorage.app",
  messagingSenderId: "717296698206",
  appId: "1:717296698206:web:7556f0e121323f426b05cf",
  measurementId: "G-0QQ67BVQ5P"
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
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
