import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCFzZ_PdKKssg7iMN3BOc6_LGBFG1-VfLg",
  authDomain: "shree-satyanarayan-jewellers.firebaseapp.com",
  databaseURL: "https://shree-satyanarayan-jewellers-default-rtdb.firebaseio.com",
  projectId: "shree-satyanarayan-jewellers",
  storageBucket: "shree-satyanarayan-jewellers.firebasestorage.app",
  messagingSenderId: "702847453357",
  appId: "1:702847453357:web:53c2b2c559f4f6073c1e24"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
