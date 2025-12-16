// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDb1i76YqVeb3gE1Wl9s2lhzZY-Z2LvC8Y",
  authDomain: "weatherdiary-bd7a0.firebaseapp.com",
  projectId: "weatherdiary-bd7a0",
  storageBucket: "weatherdiary-bd7a0.firebasestorage.app",
  messagingSenderId: "377844372978",
  appId: "1:377844372978:web:a55d22aaf1bf7e38f9076b",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export { app, db };