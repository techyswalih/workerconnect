import { addDoc, collection, onSnapshot, query, serverTimestamp, updateDoc, doc, where } from "firebase/firestore";
import { db } from "./firebase";

export function createBookingNotification({ recipientId, actorId, bookingId, title, body }) {
  if (!recipientId || !actorId || !bookingId) return Promise.resolve();
  return addDoc(collection(db, "notifications"), {
    recipientId, actorId, bookingId, title, body,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export function listenNotifications(uid, onData, onError) {
  const q = query(collection(db, "notifications"), where("recipientId", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    rows.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    onData(rows);
  }, onError);
}

export const markNotificationRead = (id) =>
  updateDoc(doc(db, "notifications", id), { read: true });
