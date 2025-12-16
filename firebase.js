// Firebase v9 modular imports (latest method)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyD2jeJLbf3rqboUeLxL_UqZ9QGzMX4ntlY",
    authDomain: "iserve-84ed5.firebaseapp.com",
    projectId: "iserve-84ed5",
    storageBucket: "iserve-84ed5.firebasestorage.app",
    messagingSenderId: "341416177550",
    appId: "1:341416177550:web:7d36d8fff6030319abbedf"
  };
  

// Initialize
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
