// Firebase Configuration
// Replace these values with your Firebase project configuration

const firebaseConfig = {
  apiKey: "AIzaSyCNANdxXLkRj5yh3ukTNUIhtflpGRnj5Oc",
  authDomain: "wosb-map.firebaseapp.com",
  projectId: "wosb-map",
  storageBucket: "wosb-map.firebasestorage.app",
  messagingSenderId: "129440716794",
  appId: "1:129440716794:web:967d1f1887f2a6c8db7643"
};

// Initialize Firebase
let db = null;
let firebaseInitialized = false;

async function initializeFirebase() {
    if (firebaseInitialized) {
        return db;
    }

    try {
        // Check if Firebase is loaded
        if (typeof firebase === 'undefined') {
            console.warn('Firebase SDK not loaded. Using localStorage instead.');
            return null;
        }

        // Check if config is still placeholder
        if (firebaseConfig.apiKey === 'YOUR_API_KEY' || firebaseConfig.projectId === 'YOUR_PROJECT_ID') {
            console.warn('Firebase not configured. Please update firebase-config.js with your Firebase credentials.');
            return null;
        }

        // Initialize Firebase
        firebase.initializeApp(firebaseConfig);
        
        // Initialize Firestore
        db = firebase.firestore();
        firebaseInitialized = true;
        
        console.log('Firebase initialized successfully');
        return db;
    } catch (error) {
        console.error('Error initializing Firebase:', error);
        return null;
    }
}

// Get Firestore database instance
async function getDatabase() {
    if (!db && !firebaseInitialized) {
        await initializeFirebase();
    }
    return db;
}

