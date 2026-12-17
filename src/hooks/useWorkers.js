import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";
import { useNow } from "./useNow";
import { isOnline } from "../utils/presence";


const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));

/**
 * Public discovery uses the worker's saved service-area coordinates.
 * Precise live GPS is kept private and is shared only through accepted bookings.
 */
/**
 * Workers who are online right now, live: they appear and disappear as they
 * switch online or offline, with no refresh needed.
 */
export function useWorkers() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const now = useNow(30000); // re-check every 30s, so a worker who closed the app drops off

  useEffect(() => {
    return onSnapshot(
      collection(db, "workers"),
      (snap) => {
        setAll(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Error loading workers:", err);
        setError(err);
        setLoading(false);
      }
    );
  }, []);

  // Show online workers at their saved service-area location. Never expose precise
  // live GPS in the public workers collection; accepted bookings carry live tracking.
  const workers = useMemo(
    () =>
      all.flatMap((w) => {
        if (!isOnline(w, now) || !finite(w.lat) || !finite(w.lng)) return [];
        return [{ ...w, lat: Number(w.lat), lng: Number(w.lng), areaLabel: w.location }];
      }),
    [all, now]
  );

  return { workers, loading, error };
}
