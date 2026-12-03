import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "./firebase";

/** Favourite workers live in users/{uid}/favorites/{workerId}. Only the owner of the account can read or change them. */
export const listenFavorites = (uid, onData, onError) =>
  onSnapshot(
    collection(db, "users", uid, "favorites"),
    (snapshot) => onData(new Set(snapshot.docs.map((d) => d.id))),
    (error) => onError?.(error)
  );

export const addFavorite = (uid, worker) =>
  setDoc(doc(db, "users", uid, "favorites", worker.id), {
    workerId: worker.id,
    workerUid: worker.uid || null,
    name: worker.name || null,
    createdAt: serverTimestamp(),
  });

export const removeFavorite = (uid, workerId) => deleteDoc(doc(db, "users", uid, "favorites", workerId));
