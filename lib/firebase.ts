// Import Firebase core
import { initializeApp } from "firebase/app";

// Import Firestore
import { getFirestore } from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDebxtxU9LyvI1SYAVGEFjqyn5uqItt-Jo",
  authDomain: "safebench-tn.firebaseapp.com",
  projectId: "safebench-tn",
  storageBucket: "safebench-tn.firebasestorage.app",
  messagingSenderId: "960143958945",
  appId: "1:960143958945:web:c3d1236b70eb76dccf21e0",
  measurementId: "G-PTZ6RCQDVD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);