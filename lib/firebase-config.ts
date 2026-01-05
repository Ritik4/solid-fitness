import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"
import { getAuth } from "firebase/auth"

// Firebase config from environment variables
const firebaseConfig ={
  apiKey: "AIzaSyD_-rQwz9fC2BAvCACqEx5JrQsghAeequU",
  authDomain: "gym-admin-c8606.firebaseapp.com",
  projectId: "gym-admin-c8606",
  storageBucket: "gym-admin-c8606.firebasestorage.app",
  messagingSenderId: "57831510336",
  appId: "1:57831510336:web:18fa60affd51e73bdc2aa5",
  measurementId: "G-89Y96BRKK2"
};



// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const db = getFirestore(app)
export const storage = getStorage(app)
export const auth = getAuth(app)

export default app
