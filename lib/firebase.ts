import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "gen-lang-client-0351913311",
  appId: "1:45861037228:web:bcbc5f34afd5166974ab09",
  apiKey: "AIzaSyBqWCBu3XGPrmxspsEXr-cM6Rz3oHv5dyA",
  authDomain: "gen-lang-client-0351913311.firebaseapp.com",
  storageBucket: "gen-lang-client-0351913311.firebasestorage.app",
  messagingSenderId: "45861037228",
};

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app, 'ai-studio-socialmini-d6ca0b08-bea5-4589-b5d4-85c6c519cdb3');
export const auth = getAuth(app);
