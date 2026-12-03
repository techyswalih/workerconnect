import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";

/**
 * The customer's start and end codes for one booking.
 * Only the customer can read them: the worker's phone never receives them.
 */
export function useBookingCodes(bookingId) {
  const [state, setState] = useState({ id: null, codes: null, error: false });

  useEffect(() => {
    if (!bookingId) return;
    return onSnapshot(
      doc(db, "bookingCodes", bookingId),
      (snap) => setState({ id: bookingId, codes: snap.exists() ? snap.data() : null, error: false }),
      (err) => {
        console.error("Codes listener failed:", err);
        setState({ id: bookingId, codes: null, error: true });
      }
    );
  }, [bookingId]);

  const ready = state.id === bookingId;
  return { codes: ready ? state.codes : null, loaded: ready, error: ready && state.error };
}
