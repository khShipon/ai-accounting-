// Firebase configuration
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAwlSGUZH8bhhvV2Jl47teZ_UB0Cf3UY_c",
  authDomain: "ai-accounting-hub.firebaseapp.com",
  projectId: "ai-accounting-hub",
  storageBucket: "ai-accounting-hub.firebasestorage.app",
  messagingSenderId: "188486959805",
  appId: "1:188486959805:web:777a1d6e2f30b0f5f32dd4",
  measurementId: "G-XB0T02YE41"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, analytics, auth, db, storage };
