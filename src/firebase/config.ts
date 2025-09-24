import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCbcL0HbNLYZmNSoDhtTnSJLWtcxNpVsvA",
  authDomain: "digilocker-medisphere.firebaseapp.com",
  projectId: "digilocker-medisphere",
  storageBucket: "digilocker-medisphere.firebasestorage.app",
  messagingSenderId: "456276548490",
  appId: "1:456276548490:web:11dbc3f18e01367d23c673",
  measurementId: "G-BDN0D83JK7"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;