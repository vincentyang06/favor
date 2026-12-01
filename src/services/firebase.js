import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAfeJNUn5sUqRqYhIRy_bLB_P3jpkCar74",
  authDomain: "favor-641a5.firebaseapp.com",
  projectId: "favor-641a5",
  storageBucket: "favor-641a5.firebasestorage.app",
  messagingSenderId: "479524848449",
  appId: "1:479524848449:web:f550aaa58949bd02a497c0"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);