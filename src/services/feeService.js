import { doc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";

import { db } from "./firebase";

/** Worker says "I paid": marks these fees as waiting for the owner to confirm. */
export const reportFeesPaid = async (feeIds, reference) => {
  const batch = writeBatch(db);
  feeIds.forEach((id) =>
    batch.update(doc(db, "fees", id), {
      status: "reported",
      paymentRef: reference.trim(),
      reportedAt: serverTimestamp(),
    })
  );
  await batch.commit();
};

/** Owner confirms the money arrived in the UPI account. */
export const confirmFee = (feeId, adminUid) =>
  updateDoc(doc(db, "fees", feeId), {
    status: "received",
    receivedAt: serverTimestamp(),
    confirmedBy: adminUid,
  });

/** Owner couldn't find the payment: the fee goes back to "due". */
export const rejectFee = (feeId) => updateDoc(doc(db, "fees", feeId), { status: "due" });
