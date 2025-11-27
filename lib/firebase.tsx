import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCqr9Bl7c7tiPi8yipIDf8MVKGSY-9uQ6c",
  authDomain: "raghu-66c50.firebaseapp.com",
  databaseURL: "https://raghu-66c50-default-rtdb.firebaseio.com",
  projectId: "raghu-66c50",
  storageBucket: "raghu-66c50.firebasestorage.app",
  messagingSenderId: "1082814252525",
  appId: "1:1082814252525:web:2dd36267de02a2816a53e4",
  measurementId: "G-N2BTC3C5ZG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);