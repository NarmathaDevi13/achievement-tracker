// For Firebase JS SDK v7.20.0 and later, measurementId is optional
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
const firebaseConfig = {
    apiKey: "AIzaSyAdPpf38OZSd5m8rd3BBf77nLdtlFBzMSM",
    authDomain: "achievement-tracker-db.firebaseapp.com",
    projectId: "achievement-tracker-db",
    storageBucket: "achievement-tracker-db.firebasestorage.app",
    messagingSenderId: "732611207742",
    appId: "1:732611207742:web:88d2b81f4232030356a76f",
    measurementId: "G-EZ634PSSSG"
  };
  const app = initializeApp(firebaseConfig);
  export const auth = getAuth(app);