import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAfkZ0wuyKngMMn6nA5F0-kLys6742n3aM",
  authDomain: "mindcraft-app-a4fb8.firebaseapp.com",
  projectId: "mindcraft-app-a4fb8",
  storageBucket: "mindcraft-app-a4fb8.firebasestorage.app",
  messagingSenderId: "990064871956",
  appId: "1:990064871956:web:f54a61a9af4b5595f47501"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);