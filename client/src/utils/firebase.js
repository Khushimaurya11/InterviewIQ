// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
    authDomain: "interviewiq-3655b.firebaseapp.com",
    projectId: "interviewiq-3655b",
    storageBucket: "interviewiq-3655b.firebasestorage.app",
    messagingSenderId: "222811226168",
    appId: "1:222811226168:web:a5b28b750f679a67ac66cd"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider()

export { auth, provider }