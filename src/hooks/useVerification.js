import { useEffect, useState } from "react";
import { collection, doc, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";
import { toMillis } from "../utils/time";

/** The signed-in worker's own verification request (or null if they haven't sent one). */
export function useMyVerification(uid) {
  const [state, setState] = useState({ uid: null, data: null });

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, "verifications", uid),
      (snap) => setState({ uid, data: snap.exists() ? snap.data() : null }),
      (err) => {
        console.error("Verification listener failed:", err);
        setState({ uid, data: null });
      }
    );
  }, [uid]);

  const ready = state.uid === uid;
  return { verification: ready ? state.data : null, loading: !ready };
}

/** Every verification request (owner only), newest first. */
export function useAllVerifications() {
  const [state, setState] = useState({ items: [], loading: true, error: "" });

  useEffect(() => {
    return onSnapshot(
      collection(db, "verifications"),
      (snap) =>
        setState({
          items: snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => toMillis(b.submittedAt, Infinity) - toMillis(a.submittedAt, Infinity)),
          loading: false,
          error: "",
        }),
      (err) => {
        console.error("Verifications listener failed:", err);
        setState({ items: [], loading: false, error: "Couldn't load verifications. Publish the latest firestore.rules." });
      }
    );
  }, []);

  return state;
}
