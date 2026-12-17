import { useCallback, useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";

import { db } from "../services/firebase";
import { calculateDistance } from "../utils/distance";

const HEARTBEAT_MS = 60_000;
const LIVE_MIN_INTERVAL_MS = 5_000; // never publish position more often than this
const LIVE_MIN_MOVE_M = 15; // ...unless the worker really moved this far
const LIVE_REFRESH_MS = 45_000; // still refresh when standing still, so the fix stays "fresh"


/**
 * The signed-in worker's online switch.
 * While they're online and this page is open, it stamps "lastSeen" every minute,
 * which is what customers use to know the worker is genuinely there.
 */
export function useWorkerPresence(uid) {
  const [worker, setWorker] = useState(null); // { id, available }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  // live GPS status while online: idle | starting | live | denied | error
  const [live, setLive] = useState({ status: "idle", message: "" });

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, "workers"), where("uid", "==", uid)),
      (snap) => {
        const d = snap.docs[0];
        setWorker(d ? { id: d.id, available: d.data().available === true } : null);
        setLoading(false);
      },
      (err) => {
        console.error("Presence listener failed:", err);
        setError("Couldn't load your online status.");
        setLoading(false);
      }
    );
  }, [uid]);

  const id = worker?.id;
  const online = !!worker?.available;

  useEffect(() => {
    if (!id || !online) return;

    const beat = () =>
      updateDoc(doc(db, "workers", id), { lastSeen: serverTimestamp() }).catch((err) =>
        console.warn("Check-in failed:", err.code)
      );

    beat(); // straight away, so reopening the dashboard puts them back on the map
    const timer = setInterval(beat, HEARTBEAT_MS);
    const onVisible = () => document.visibilityState === "visible" && beat();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [id, online, uid]);


  // While online, save precise GPS privately at workerLocations/{uid}.
  // Customer discovery uses service-area coordinates; accepted-job tracking
  // shares precise GPS through the booking document.
  useEffect(() => {
    if (!id || !uid || !online) {
      setLive({ status: "idle", message: "" });
      return;
    }
    if (!window.isSecureContext || !navigator.geolocation) {
      setLive({
        status: "error",
        message: "Live location needs HTTPS and a browser that can share location.",
      });
      return;
    }

    setLive({ status: "starting", message: "" });
    let cancelled = false;
    let last = { at: 0, lat: null, lng: null };

    const publish = async (pos) => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      const now = Date.now();
      const movedM = last.lat == null ? Infinity : calculateDistance(last.lat, last.lng, lat, lng) * 1000;
      const due =
        last.lat == null ||
        (now - last.at >= LIVE_MIN_INTERVAL_MS && movedM >= LIVE_MIN_MOVE_M) ||
        now - last.at >= LIVE_REFRESH_MS;
      if (!due) return;
      last = { at: now, lat, lng };

      try {
        await setDoc(doc(db, "workerLocations", uid), {
          uid,
          workerId: id,
          lat,
          lng,
          accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
          updatedAt: serverTimestamp(),
        }, { merge: true });
        if (!cancelled) setLive({ status: "live", message: "" });
      } catch (err) {
        console.error("Live position write failed:", err);
        last.at = 0; // retry on the next GPS fix
        if (!cancelled) {
          setLive({
            status: "error",
            message:
              err.code === "permission-denied"
                ? "Your live location couldn't be saved. Publish the latest firestore.rules in the Firebase Console."
                : "Couldn't send your live location. Retrying with the next GPS update.",
          });
        }
      }
    };

    const onError = (err) => {
      if (cancelled) return;
      setLive(
        err.code === 1
          ? {
              status: "denied",
              message: "Location is blocked, so customers can't see you. Allow it in your browser settings.",
            }
          : { status: "starting", message: "Waiting for a GPS signal…" }
      );
    };

    const watchId = navigator.geolocation.watchPosition(publish, onError, {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 20000,
    });

    return () => {
      cancelled = true;
      navigator.geolocation.clearWatch(watchId);
    };
  }, [id, online, uid]);

  const setOnline = useCallback(
    async (next) => {
      if (!id || !uid) return;
      setSaving(true);
      setError("");
      try {
        await updateDoc(doc(db, "workers", id), {
          available: next,
          lastSeen: serverTimestamp(),
        });
        if (!next) {
          // Remove the private GPS fix when the worker goes offline.
          await deleteDoc(doc(db, "workerLocations", uid)).catch((locationErr) => {
            console.warn("Could not clear private worker location:", locationErr.code);
          });
        }
      } catch (err) {
        console.error(err);
        setError(
          err.code === "permission-denied"
            ? "The database refused the change. Publish the latest firestore.rules in the Firebase Console."
            : "Couldn't change your status. Check your connection and try again."
        );
      } finally {
        setSaving(false);
      }
    },
    [id, uid]
  );

  return { loading, online, hasProfile: !!worker, saving, error, setOnline, live };
}
