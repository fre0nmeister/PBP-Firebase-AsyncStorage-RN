import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCgVXFU_J5JY3bJKq-ovjkwlPeodKxz3_k",
  authDomain: "rn-mahasiswa.firebaseapp.com",
  projectId: "rn-mahasiswa",
  storageBucket: "rn-mahasiswa.firebasestorage.app",
  messagingSenderId: "369493786946",
  appId: "1:369493786946:web:c2bfa1e15bae79a0aac8db",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
