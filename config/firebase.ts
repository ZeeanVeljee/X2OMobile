import { initializeApp, getApps, getApp } from 'firebase/app';
import { Auth, initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Replace with your Firebase project configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
let app;
let auth: Auth;

try {
    if (getApps().length === 0) {
        app = initializeApp(firebaseConfig);
        // Initialize Auth with AsyncStorage persistence for React Native
        auth = initializeAuth(app, {
            // @ts-ignore: getReactNativePersistence is available at runtime but missing in some type definitions
            persistence: getReactNativePersistence(ReactNativeAsyncStorage)
        });
    } else {
        app = getApp();
        auth = getAuth(app);
    }
} catch (error) {
    console.warn("Firebase initialization failed. Check your config.", error);
}

export { auth };
