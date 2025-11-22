// src/firebase.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyC3zMYzQpaNe2NJfip7GQLBWHJkWaZ26fc",
  authDomain: "notes-8f756.firebaseapp.com",
  projectId: "notes-8f756",
  storageBucket: "notes-8f756.appspot.com",   // ✔ corrected storageBucket
  messagingSenderId: "874426002912",
  appId: "1:874426002912:web:70bc70b2c9b687a0cc8f85"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore database
export const db = getFirestore(app);

// Google login helper
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google Sign-in Error:", error);
    throw error;
  }
}
