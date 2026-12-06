import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDEer1eqKf3q9EUvFJmfxVF0LtnciownBQ",
    authDomain: "crsm-images.firebaseapp.com",
    projectId: "crsm-images",
    storageBucket: "crsm-images.appspot.com",
    messagingSenderId: "198512196308",
    appId: "1:198512196308:web:828f9f3e7546b1b56c5941"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export { storage };
