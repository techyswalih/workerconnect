import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";

import { db } from "./firebase";

/**
 * Worker sends their ID for review. The status is always "pending": only the owner can approve.
 * The photos are saved as separate records that only the owner can read.
 */
export async function submitVerification({ uid, workerName, docType, front, back, selfie }) {
  const ref = doc(db, "verifications", uid);
  const existing = await getDoc(ref);
  const batch = writeBatch(db);

  if (existing.exists()) {
    // Re-submitting after a rejection.
    batch.update(ref, { docType, status: "pending", submittedAt: serverTimestamp() });
  } else {
    batch.set(ref, { uid, workerName: workerName || null, docType, status: "pending", submittedAt: serverTimestamp() });
  }

  Object.entries({ front, back: back || "", selfie }).forEach(([kind, dataUrl]) => {
    batch.set(doc(db, "verificationFiles", `${uid}_${kind}`), {
      uid,
      kind,
      dataUrl,
      createdAt: serverTimestamp(),
    });
  });

  await batch.commit();
}

/** Owner approves: the request is marked approved AND the worker's public profile gets the badge. */
export async function approveVerification(adminUid, uid, workerDocId) {
  const batch = writeBatch(db);
  batch.update(doc(db, "verifications", uid), {
    status: "approved",
    reviewedAt: serverTimestamp(),
    reviewedBy: adminUid,
  });
  batch.update(doc(db, "workers", workerDocId), { verified: true, verifiedAt: serverTimestamp() });
  await batch.commit();
}

export async function rejectVerification(adminUid, uid, reason) {
  const batch = writeBatch(db);
  batch.update(doc(db, "verifications", uid), {
    status: "rejected",
    reason: reason.trim().slice(0, 300),
    reviewedAt: serverTimestamp(),
    reviewedBy: adminUid,
  });
  await batch.commit();
}

/** Owner opens a worker's photos. */
export async function loadVerificationFiles(uid) {
  const kinds = ["front", "back", "selfie"];
  const snaps = await Promise.all(kinds.map((k) => getDoc(doc(db, "verificationFiles", `${uid}_${k}`))));
  return Object.fromEntries(kinds.map((k, i) => [k, snaps[i].exists() ? snaps[i].data().dataUrl : ""]));
}
