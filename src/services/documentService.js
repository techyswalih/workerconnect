import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, where, writeBatch, updateDoc } from "firebase/firestore";

import { db } from "./firebase";
import { toMillis } from "../utils/time";

/** Saves qualification documents in one atomic write. They are private to the worker and the owner. */
export const saveWorkerDocuments = async (workerUid, docs) => {
  if (docs.length === 0) return;
  const batch = writeBatch(db);
  docs.forEach((d) =>
    batch.set(doc(collection(db, "workerDocuments")), {
      workerUid,
      label: d.label,
      kind: d.kind,
      dataUrl: d.dataUrl,
      createdAt: serverTimestamp(),
    })
  );
  await batch.commit();
};

export const deleteWorkerDocument = (id) => deleteDoc(doc(db, "workerDocuments", id));

/** Keeps the public "documents shared" count on the worker profile in step. */
export const setWorkerDocumentCount = (workerId, count) =>
  updateDoc(doc(db, "workers", workerId), { documentCount: count });

export const listenWorkerDocuments = (workerUid, onData, onError) =>
  onSnapshot(
    query(collection(db, "workerDocuments"), where("workerUid", "==", workerUid)),
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => toMillis(a.createdAt, Infinity) - toMillis(b.createdAt, Infinity))
      ),
    (err) => {
      console.error("Documents listener failed:", err);
      onError?.(err);
    }
  );
