
import { initializeApp } from "firebase/app";

import{getAuth} from "firebase/auth";
import {getFirestore} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBpbHwKT4vsanvk193vctyBm6iLpJFaYBE",
  authDomain: "musify-d0e2d.firebaseapp.com",
  projectId: "musify-d0e2d",
  storageBucket: "musify-d0e2d.firebasestorage.app",
  messagingSenderId: "253284036715",
  appId: "1:253284036715:web:ae0d76677f65c7951cc12e"
};

const app = initializeApp(firebaseConfig);
export let _Auth=getAuth(app);
export let _DB=getFirestore(app);