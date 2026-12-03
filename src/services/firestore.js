import { db } from "./firebase";
import { REGIONS, DEFAULT_COUNTRY } from "../utils/regions";

import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";


// Save user data
export const saveUser = async (uid, data) => {

  await setDoc(
    doc(db, "users", uid),
    data
  );

};


// Get user data
export const getUser = async (uid) => {

  const snap = await getDoc(
    doc(db, "users", uid)
  );


  if (snap.exists()) {

    return snap.data();

  }


  return null;

};



// Get all workers
export const getWorkers = async () => {

  const snapshot = await getDocs(
    collection(db, "workers")
  );


  return snapshot.docs.map((doc) => ({

    id: doc.id,

    ...doc.data()

  }));

};

// The country this device is set to (chosen in the country picker, saved by RegionContext).
const deviceCountry = () => {
  try {
    const code = localStorage.getItem("wc_country");
    return code && REGIONS[code] ? code : DEFAULT_COUNTRY;
  } catch {
    return DEFAULT_COUNTRY;
  }
};

// Make sure a logged-in user has a profile document.
// Repairs accounts whose sign-up was interrupted before the profile was saved.
export const ensureProfile = async (user, { allowCreate = true, phone = "", legalAcceptedAt = null, legalVersion = "" } = {}) => {
  const existing = await getUser(user.uid);
  if (existing) return existing;

  const workerSnap = await getDocs(
    query(collection(db, "workers"), where("uid", "==", user.uid))
  );
  const worker = workerSnap.docs[0]?.data();

  // Worker sign-in must never silently create a customer account.
  if (!worker && !allowCreate) return null;

  const profile = worker
    ? {
        name: worker.name,
        email: user.email,
        phone: worker.phone || "",
        country: worker.country || deviceCountry(),
        role: "worker",
      }
    : {
        name: user.displayName || (user.email || "").split("@")[0],
        email: user.email,
        phone,
        country: deviceCountry(),
        role: "customer",
      };

  await saveUser(user.uid, { ...profile, ...(legalAcceptedAt ? { legalAcceptedAt, legalVersion } : {}), createdAt: serverTimestamp() });
  return profile;
};


// The worker profile (if any) that belongs to this login.
export const getWorkerByUid = async (uid) => {
  const snap = await getDocs(
    query(collection(db, "workers"), where("uid", "==", uid))
  );
  return snap.docs[0]?.data() || null;
};

// Change a few fields of a profile (role changes are blocked by the rules).
export const updateUser = (uid, data) => updateDoc(doc(db, "users", uid), data);
