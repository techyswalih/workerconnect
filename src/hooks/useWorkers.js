import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";
import { useNow } from "./useNow";
import { isOnline } from "../utils/presence";

import { toMillis } from "../utils/time";
import { ONLINE_WINDOW_MS } from "../utils/presence";

const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));

/**
 * The worker's CURRENT position, or null when there is no fresh live fix.
 * The city saved at sign-up (lat/lng) is deliberately never used for distance.
 */
function livePosition(w, now) {
  if (!finite(w.liveLat) || !finite(w.liveLng)) return null;
  const at = toMillis(w.liveUpdatedAt);
  if (!at || now - at > ONLINE_WINDOW_MS) return null;
  return { lat: Number(w.liveLat), lng: Number(w.liveLng), at };
}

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

  // Online workers with a fresh live fix. lat/lng are replaced by the live position, so every
  // consumer (pins, distance, sorting) automatically uses where the worker is right now.
  const workers = useMemo(
    () =>
      all.flatMap((w) => {
        if (!isOnline(w, now)) return [];
        const pos = livePosition(w, now);
        return pos ? [{ ...w, lat: pos.lat, lng: pos.lng, liveAt: pos.at, areaLabel: w.location }] : [];
      }),
    [all, now]
  );

  return { workers, loading, error };
}
