import { doc, serverTimestamp, writeBatch } from "firebase/firestore";

import { db } from "./firebase";

/**
 * Saves a customer's review and marks the booking as reviewed, in ONE atomic write.
 * The review's id is the booking's id, so a job can only ever be reviewed once.
 */
export const submitReview = async (booking, rating, comment, { tags = [], tip = 0 } = {}) => {
  const firstName = String(booking.customerName || "Customer").trim().split(/\s+/)[0];
  const batch = writeBatch(db);

  batch.set(doc(db, "reviews", booking.id), {
    bookingId: booking.id,
    workerId: booking.workerId,
    workerUid: booking.workerUid,
    workerName: booking.workerName || null,
    customerId: booking.customerId,
    customerName: firstName, // first name only: reviews are public
    rating,
    comment: comment.trim().slice(0, 500),
    tags: tags.slice(0, 5), // quick compliments, like in Uber
    tip: Number(tip) > 0 ? Number(tip) : 0, // intended tip in the base currency, paid to the worker directly
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, "bookings", booking.id), {
    reviewed: true,
    rating,
  });

  await batch.commit();
};
