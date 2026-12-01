import { db } from './firebase';
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  getDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { sendPushNotification } from './notificationService';

export const subscribeToOpenFavors = (callback) => {
  const q = query(
    collection(db, 'favors'),
    where('status', '==', 'Open'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const favors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(favors);
  });
};

export const subscribeToMyFavors = (userId, callback) => {
  const q = query(
    collection(db, 'favors'),
    where('requesterId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const favors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(favors);
  });
};

export const subscribeToAcceptedFavors = (userId, callback) => {
  const q = query(
    collection(db, 'favors'),
    where('helperId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const favors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(favors);
  });
};

export const postFavor = async (favorData) => {
  const docRef = await addDoc(collection(db, 'favors'), {
    ...favorData,
    status: 'Open',
    helperId: null,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const acceptFavor = async (favorId, helperId) => {
  const favorRef = doc(db, 'favors', favorId);
  const favorSnap = await getDoc(favorRef);
  const favor = favorSnap.data();

  const helperRef = doc(db, 'users', helperId);
  const helperSnap = await getDoc(helperRef);
  const helper = helperSnap.data();

  await updateDoc(favorRef, {
    helperId,
    helperName: helper?.name || 'Unknown',
    status: 'Accepted',
  });

  const requesterRef = doc(db, 'users', favor.requesterId);
  const requesterSnap = await getDoc(requesterRef);
  const requester = requesterSnap.data();

  if (requester?.expoPushToken) {
    await sendPushNotification(
      requester.expoPushToken,
      '🎉 Favor Accepted!',
      `Someone accepted your favor: "${favor.title}"`
    );
  }
};

export const markFavorComplete = async (favorId) => {
  const favorRef = doc(db, 'favors', favorId);
  const favorSnap = await getDoc(favorRef);
  const favor = favorSnap.data();

  await updateDoc(favorRef, {
    status: 'Completed',
  });

  const requesterRef = doc(db, 'users', favor.requesterId);
  const requesterSnap = await getDoc(requesterRef);
  const requester = requesterSnap.data();

  if (requester?.expoPushToken) {
    await sendPushNotification(
      requester.expoPushToken,
      '✅ Favor Completed!',
      `Your favor "${favor.title}" has been marked complete!`
    );
  }
};

export const getFavorById = async (favorId) => {
  const favorRef = doc(db, 'favors', favorId);
  const snapshot = await getDoc(favorRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() };
  }
  return null;
};

export const deleteFavor = async (favorId) => {
  const favorRef = doc(db, 'favors', favorId);
  await deleteDoc(favorRef);
};

export const cancelFavor = async (favorId) => {
  const favorRef = doc(db, 'favors', favorId);
  await updateDoc(favorRef, {
    helperId: null,
    helperName: null,
    status: 'Open',
  });
};

export const editFavor = async (favorId, title, description, compensation) => {
  const favorRef = doc(db, 'favors', favorId);
  await updateDoc(favorRef, {
    title,
    description,
    compensation: compensation.startsWith('$') ? compensation : `$${compensation}`,
  });
};