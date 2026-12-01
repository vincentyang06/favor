import { db } from './firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { sendPushNotification } from './notificationService';

export const subscribeToMessages = (favorId, callback) => {
  const q = query(
    collection(db, 'favors', favorId, 'messages'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    callback(messages);
  });
};

export const sendMessage = async (favorId, senderId, senderName, text, favor) => {
  await addDoc(collection(db, 'favors', favorId, 'messages'), {
    senderId,
    senderName,
    text: text.trim(),
    createdAt: serverTimestamp(),
  });

  await updateDoc(doc(db, 'favors', favorId), {
    lastMessage: text.trim(),
    lastMessageAt: serverTimestamp(),
  });

  const recipientId =
    favor.requesterId === senderId ? favor.helperId : favor.requesterId;
  if (!recipientId) return;

  const recipientSnap = await getDoc(doc(db, 'users', recipientId));
  const recipient = recipientSnap.data();

  if (recipient?.expoPushToken) {
    await sendPushNotification(
      recipient.expoPushToken,
      `${senderName} sent a message`,
      text.length > 60 ? text.slice(0, 60) + '…' : text
    );
  }
};
