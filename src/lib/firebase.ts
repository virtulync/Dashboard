import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBHphj-UC9lVbuqn2xAvYxlyuQlDex1fd0",
  authDomain: "virtulync-1241a.firebaseapp.com",
  projectId: "virtulync-1241a",
  storageBucket: "virtulync-1241a.firebasestorage.app",
  messagingSenderId: "196264969089",
  appId: "1:196264969089:web:db1a07cbbd274458bc1e80",
  measurementId: "G-4Z199FPSXW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Analytics only in browser
if (typeof window !== "undefined") {
  getAnalytics(app);
}
