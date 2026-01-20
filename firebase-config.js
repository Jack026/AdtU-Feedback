// Firebase Configuration Template
// Replace these values with your Firebase project credentials

const firebaseConfig = {
    apiKey: "AIzaSyDYSFdlo90WHwpRFEbeVZKl6OAQohn8fPI",
    authDomain: "adtu-feedbacks.firebaseapp.com",
    projectId: "adtu-feedbacks",
    storageBucket: "adtu-feedbacks.firebasestorage.app",
    messagingSenderId: "927569962528",
    appId: "1:927569962528:web:6cd03c490f5b8d53aafe45",
    measurementId: "G-VBPG2JH2BT"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log('Firebase initialized successfully');
