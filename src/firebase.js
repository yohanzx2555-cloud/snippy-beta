import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Firebase Web config is public client configuration, not an admin credential.
// Environment variables may override these values for other deployment environments.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAG9QXlja89B5ezGWqbU9Ub_HrMRSLkv6I',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'zonasocial.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'zonasocial',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'zonasocial.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '359845440783',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:359845440783:web:3e633c6298fb916355627a',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-7821S6TL2H'
};

export const firebaseReady = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.storageBucket &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId
);

const app = firebaseReady ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const storage = app ? getStorage(app) : null;

// Analytics is optional and is initialized only in supported browser environments.
if (app && typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) getAnalytics(app);
    })
    .catch(() => {
      // Analytics must never prevent authentication or the app from loading.
    });
}
