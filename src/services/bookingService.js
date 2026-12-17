import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "./firebase";
import { toMillis } from "../utils/time";
import { PLATFORM_COMMISSION_RATE, calculatePlatformCommission } from "../utils/fees";
import { generateCodes } from "../utils/codes";

/** Bookings in these states are "live": they can still change. */
export const ACTIVE_STATUSES = ["pending", "accepted", "started"];

const newestFirst = (a, b) =>
  toMillis(b.createdAt, Number.MAX_SAFE_INTEGER) -
  toMillis(a.createdAt, Number.MAX_SAFE_INTEGER);

const mapDocs = (snapshot) =>
  snapshot.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);

// =========================================
// Create booking (customer)
// =========================================
export const createBooking = async ({
  customerId,
  customerName,
  customerPhone = null,
  customerLat,
  customerLng,
  worker,
  offeredAmount,
  workDescription = "",
  estimatedHours = null,
  scheduledDate,
  scheduledTime,
  scheduledTz = "Asia/Kolkata",
  country = "IN",
  paymentMethod = "Cash",
}) => {
  // The booking and its two secret codes are saved together. The codes live in their own
  // record that only the customer can read, so the worker's phone never receives them.
  const ref = doc(collection(db, "bookings"));
  const { startCode, endCode } = generateCodes();
  const batch = writeBatch(db);

  batch.set(ref, {
    customerId,
    customerName,
    customerPhone,
    customerLat,
    customerLng,

    // workerId = Firestore id of the document in "workers"
    // workerUid = Firebase Auth uid of the worker (used to find their jobs)
    workerId: worker.id,
    workerUid: worker.uid,
    workerName: worker.name,
    workerPhone: worker.phone || null,
    workerProfession: worker.profession || null,
    workerCharge: worker.charge ?? null,
    offeredAmount: Number(offeredAmount),
    workDescription: String(workDescription).trim(),
    estimatedHours: Number(estimatedHours),
    scheduledDate,
    scheduledTime,
    scheduledTz, // time zone the customer picked the slot in, so the worker sees the right local time
    country,
    paymentMethod, // Cash / UPI / local method selected for direct payment to the worker
    paymentArrangement: "direct", // customer pays the worker outside WorkerConnect
    directPaymentStatus: "unpaid",
    customerMarkedPaid: false,
    workerConfirmedPaid: false,
    agreedAmount: null,
    counterAmount: null,
    negotiationStatus: "pending_worker",
    negotiationUpdatedAt: serverTimestamp(),

    workerLat: null,
    workerLng: null,
    workerHeading: null,
    locationUpdatedAt: null,

    status: "pending",
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, "bookingCodes", ref.id), {
    customerId,
    startCode,
    endCode,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return ref.id;
};

// =========================================
// Listeners
// =========================================
export const listenWorkerBookings = (workerUid, onData, onError) => {
  const q = query(
    collection(db, "bookings"),
    where("workerUid", "==", workerUid)
  );

  return onSnapshot(
    q,
    (snapshot) => onData(mapDocs(snapshot)),
    (error) => {
      console.error("Worker bookings listener failed:", error);
      onError?.(error);
    }
  );
};

export const listenCustomerBookings = (customerId, onData, onError) => {
  const q = query(
    collection(db, "bookings"),
    where("customerId", "==", customerId)
  );

  return onSnapshot(
    q,
    (snapshot) => onData(mapDocs(snapshot)),
    (error) => {
      console.error("Customer bookings listener failed:", error);
      onError?.(error);
    }
  );
};

// =========================================
// Status changes
// =========================================
const setStatus = (bookingId, status, extra = {}) =>
  updateDoc(doc(db, "bookings", bookingId), {
    status,
    statusUpdatedAt: serverTimestamp(),
    ...extra,
  });



/** Worker accepts the customer's offered price. */
export const acceptCustomerOffer = (booking) => updateDoc(doc(db, "bookings", booking.id), {
  status: "accepted",
  agreedAmount: Number(booking.offeredAmount),
  negotiationStatus: "agreed",
  statusUpdatedAt: serverTimestamp(),
  negotiationUpdatedAt: serverTimestamp(),
});

/** Worker sends a counteroffer; booking remains pending until the customer responds. */
export const counterBookingPrice = (bookingId, amount) => updateDoc(doc(db, "bookings", bookingId), {
  counterAmount: Number(amount),
  negotiationStatus: "countered",
  negotiationUpdatedAt: serverTimestamp(),
});

/** Customer accepts the worker's counteroffer and confirms the job. */
export const acceptWorkerCounter = (booking) => updateDoc(doc(db, "bookings", booking.id), {
  status: "accepted",
  agreedAmount: Number(booking.counterAmount),
  negotiationStatus: "agreed",
  statusUpdatedAt: serverTimestamp(),
  negotiationUpdatedAt: serverTimestamp(),
});
export const rejectBooking = (id) => setStatus(id, "rejected");

/** Customer declines a worker counteroffer without accepting it. */
export const rejectWorkerCounter = (bookingId) => updateDoc(doc(db, "bookings", bookingId), {
  status: "rejected", negotiationStatus: "rejected", negotiationUpdatedAt: serverTimestamp(), statusUpdatedAt: serverTimestamp(),
});

/** Worker begins the work. Only succeeds when `code` matches the customer's start code. */
export const startWork = (id, code) =>
  setStatus(id, "started", { startedAt: serverTimestamp(), startCodeInput: code });
export const completeBooking = (id) => setStatus(id, "completed");

/** Customer records that they paid the worker directly (outside WorkerConnect). */
export const markDirectPaymentSent = (bookingId) => updateDoc(doc(db, "bookings", bookingId), {
  customerMarkedPaid: true,
  customerMarkedPaidAt: serverTimestamp(),
  directPaymentStatus: "awaiting_worker_confirmation",
});

/** Worker confirms that the direct payment was received. No money moves through WorkerConnect. */
export const confirmDirectPaymentReceived = (bookingId) => updateDoc(doc(db, "bookings", bookingId), {
  workerConfirmedPaid: true,
  workerConfirmedPaidAt: serverTimestamp(),
  directPaymentStatus: "paid",
});
export const cancelBooking = (id, reason = null) =>
  setStatus(id, "cancelled", reason ? { cancelReason: String(reason).slice(0, 60) } : {});

/**
 * Finishes a job together with its proof photos, in ONE atomic write:
 * either the photos are saved and the job is completed, or neither happens.
 */
export const completeBookingWithPhotos = async (booking, photoDataUrls, endCode) => {
  const batch = writeBatch(db);

  photoDataUrls.forEach((dataUrl) => {
    batch.set(doc(collection(db, "jobPhotos")), {
      bookingId: booking.id,
      workerUid: booking.workerUid,
      workerName: booking.workerName || null,
      customerId: booking.customerId,
      customerName: booking.customerName || null,
      dataUrl,
      createdAt: serverTimestamp(),
    });
  });

  // The 5% platform commission is recorded atomically with job completion.
  const serviceAmount = Number(booking.agreedAmount ?? booking.offeredAmount ?? 0);
  const commissionAmount = calculatePlatformCommission(serviceAmount);
  batch.set(doc(db, "fees", booking.id), {
    bookingId: booking.id,
    workerUid: booking.workerUid,
    workerName: booking.workerName || null,
    customerName: booking.customerName || null,
    serviceAmount,
    commissionRate: PLATFORM_COMMISSION_RATE,
    amount: commissionAmount,
    status: "due",
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, "bookings", booking.id), {
    status: "completed",
    statusUpdatedAt: serverTimestamp(),
    completedAt: serverTimestamp(),
    photoCount: photoDataUrls.length,
    endCodeInput: endCode, // the database compares this with the customer's secret end code
  });

  await batch.commit();
};

// =========================================
// Live location (worker -> booking document)
// =========================================
export const updateWorkerLocation = (bookingId, lat, lng, heading = null) =>
  updateDoc(doc(db, "bookings", bookingId), {
    workerLat: lat,
    workerLng: lng,
    workerHeading: heading,
    locationUpdatedAt: serverTimestamp(),
  });
