import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB8lSScay3Sc_-09q_R5UQIPwuDjW1SnBQ",
  authDomain: "ssjewellary-f2345.firebaseapp.com",
  databaseURL: "https://ssjewellary-f2345-default-rtdb.firebaseio.com",
  projectId: "ssjewellary-f2345",
  storageBucket: "ssjewellary-f2345.firebasestorage.app",
  messagingSenderId: "420356878733",
  appId: "1:420356878733:web:1fcf29659c0d9af5e3cdc4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
