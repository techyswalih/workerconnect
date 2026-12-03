import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyBrHqKgZ3Z89TGvsFaDs4t2EVS-GfPTXAw",
  authDomain: "workerconnect-6aa79.firebaseapp.com",
  projectId: "workerconnect-6aa79",
  storageBucket: "workerconnect-6aa79.firebasestorage.app",
  messagingSenderId: "719507651621",
  appId: "1:719507651621:web:c3634290a9cb3be25d93cc",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, "asia-south1");

export default app;