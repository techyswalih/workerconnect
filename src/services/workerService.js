import { db } from "./firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

export const addWorker = async (workerData) => {
  return await addDoc(collection(db, "workers"), workerData);
};

export const getWorkers = async () => {
  const snapshot = await getDocs(collection(db, "workers"));

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));
};