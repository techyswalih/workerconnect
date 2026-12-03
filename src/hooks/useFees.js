import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db } from "../services/firebase";
import { newestFirst } from "../utils/fees";

function useFeeQuery(makeQuery, key) {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!key) return;
    return onSnapshot(
      makeQuery(),
      (snap) => {
        setFees(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst));
        setLoading(false);
      },
      (err) => {
        console.error("Fees listener failed:", err);
        setError(
          err.code === "permission-denied"
            ? "The database refused access to fees. Publish the latest firestore.rules."
            : "Couldn't load fees. Check your connection."
        );
        setLoading(false);
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { fees, loading, error };
}

/** The signed-in worker's own fees. */
export const useWorkerFees = (uid) =>
  useFeeQuery(() => query(collection(db, "fees"), where("workerUid", "==", uid)), uid);

/** Every fee (owner only). */
export const useAllFees = (enabled = true) =>
  useFeeQuery(() => collection(db, "fees"), enabled ? "all" : "");
