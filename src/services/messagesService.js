import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  runTransaction,
} from "firebase/firestore";
import { db } from "./firebase";

// Both participants must calculate the exact same document ID, regardless of
// which account opens the chat first.
export const getConversationId = (bookingId, uidA, uidB) =>
  [bookingId, uidA, uidB].sort().map((value) => encodeURIComponent(value)).join("__");

export async function openConversation({ bookingId, currentUid, otherUid }) {
  if (!bookingId || !currentUid || !otherUid || currentUid === otherUid) {
    throw new Error("A conversation needs two different signed-in users.");
  }
  const conversationId = getConversationId(bookingId, currentUid, otherUid);
  const ref = doc(db, "conversations", conversationId);
  const participants = [currentUid, otherUid].sort();

  // A transaction avoids two accounts racing to create the same conversation.
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(ref);
    if (!existing.exists()) {
      transaction.set(ref, {
        bookingId,
        participants,
        createdAt: serverTimestamp(),
      });
      return;
    }

    const data = existing.data();
    if (data.bookingId !== bookingId ||
        !participants.every((uid) => data.participants?.includes(uid)) ||
        data.participants?.length !== 2) {
      throw new Error("You don't have access to this conversation.");
    }
  });
  return conversationId;
}

export function listenMessages(conversationId, onData, onError) {
  const q = query(
    collection(db, "conversations", conversationId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  }, onError);
}

export async function sendMessage(conversationId, senderId, text) {
  const clean = String(text || "").trim();
  if (!clean || clean.length > 4000) throw new Error("Message must be between 1 and 4000 characters.");
  await addDoc(collection(db, "conversations", conversationId, "messages"), {
    senderId,
    text: clean,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, "conversations", conversationId), {
    lastMessage: clean.slice(0, 500),
    lastMessageAt: serverTimestamp(),
  });
}
