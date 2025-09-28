// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInWithCustomToken, signOut as firebaseSignOut } from "firebase/auth";
import Cookies from 'js-cookie';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDUO78ndC9lQL7BQGNqTITgbKC0ia7n2H8",
  authDomain: "anugerahisolasi-5db6a.firebaseapp.com",
  projectId: "anugerahisolasi-5db6a",
  storageBucket: "anugerahisolasi-5db6a.appspot.com",
  messagingSenderId: "884107286183",
  appId: "1:884107286183:web:5e971c5b03109866c02d82"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);


auth.onIdTokenChanged(async (user) => {
    if (user) {
        const token = await user.getIdToken();
        Cookies.set('session', token, { expires: 7 }); // Set cookie for 7 days
    } else {
        Cookies.remove('session');
    }
});


const signOut = async () => {
    await firebaseSignOut(auth);
    Cookies.remove('session');
    window.location.href = '/login';
};


export { app, db, auth, signOut };
