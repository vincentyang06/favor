import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  increment,
} from 'firebase/firestore';

export const createUserProfile = async (userId, name) => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) {
    await setDoc(userRef, {
      name,
      profilePhotoURL: null,
      completedFavorCount: 0,
      createdAt: new Date().toISOString(),
    });
  }
};

export const getUserProfile = async (userId) => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() };
  }
  return null;
};

export const incrementCompletedFavorCount = async (userId) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    completedFavorCount: increment(1),
  });
};