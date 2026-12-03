import { collection, getDocs, query, where } from "firebase/firestore";

import { db } from "./firebase";
import { toMillis } from "../utils/time";

const mapDocs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

/** Everything the owner dashboard lists (photos are loaded per booking). */
export async function loadAdminData() {
  const [users, workers, bookings] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "workers")),
    getDocs(collection(db, "bookings")),
  ]);

  return {
    users: mapDocs(users),
    workers: mapDocs(workers),
    bookings: mapDocs(bookings).sort(
      (a, b) => toMillis(b.createdAt, Infinity) - toMillis(a.createdAt, Infinity)
    ),
  };
}

export async function loadBookingPhotos(bookingId) {
  const snap = await getDocs(
    query(collection(db, "jobPhotos"), where("bookingId", "==", bookingId))
  );
  return mapDocs(snap).sort(
    (a, b) => toMillis(a.createdAt, 0) - toMillis(b.createdAt, 0)
  );
}
