import { useEffect, useRef, useState } from "react";

import { updateWorkerLocation } from "../services/bookingService";
import { calculateDistance } from "../utils/distance";

const MIN_INTERVAL_MS = 3000; // never write more often than this
const MIN_MOVE_M = 5; // ...unless the worker actually moved this far
const HEARTBEAT_MS = 15000; // still send a heartbeat when standing still

const INITIAL = {
  status: "idle", // idle | starting | sharing | denied | error
  coords: null,
  accuracy: null,
  lastSentAt: null,
  error: null,
};

/**
 * Streams the worker's GPS position into every accepted booking.
 * One watcher is shared by all active jobs, it starts and stops by itself
 * when `bookingIds` changes, and it also resumes after a page refresh.
 */
export function useLiveLocationSharing(bookingIds) {
  const [state, setState] = useState(INITIAL);
  const key = bookingIds.join(",");
  const last = useRef({ at: 0, lat: null, lng: null });

  useEffect(() => {
    const ids = key ? key.split(",") : [];

    if (ids.length === 0) {
      setState(INITIAL);
      return;
    }

    if (!window.isSecureContext) {
      setState({
        ...INITIAL,
        status: "error",
        error:
          "Live location needs HTTPS. Open the site through a secure link (localhost, a deployed URL, or a tunnel).",
      });
      return;
    }

    if (!navigator.geolocation) {
      setState({
        ...INITIAL,
        status: "error",
        error: "This browser can't share location.",
      });
      return;
    }

    last.current = { at: 0, lat: null, lng: null };
    setState((s) => ({ ...s, status: "starting", error: null }));

    let cancelled = false;
    let wakeLock = null;

    // Keep the screen awake: phones pause GPS when the screen turns off.
    const lockScreen = async () => {
      try {
        if ("wakeLock" in navigator) {
          wakeLock = await navigator.wakeLock.request("screen");
        }
      } catch {
        /* optional nicety */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") lockScreen();
    };
    lockScreen();
    document.addEventListener("visibilitychange", onVisible);

    const onPosition = async (pos) => {
      const { latitude: lat, longitude: lng, accuracy, heading } = pos.coords;

      setState((s) => ({
        ...s,
        status: s.status === "error" ? "error" : "sharing",
        coords: { lat, lng },
        accuracy,
        error: s.status === "error" ? s.error : null,
      }));

      const now = Date.now();
      const prev = last.current;
      const movedM =
        prev.lat == null
          ? Infinity
          : calculateDistance(prev.lat, prev.lng, lat, lng) * 1000;

      const due =
        prev.lat == null ||
        (now - prev.at >= MIN_INTERVAL_MS && movedM >= MIN_MOVE_M) ||
        now - prev.at >= HEARTBEAT_MS;

      if (!due) return;
      last.current = { at: now, lat, lng };

      try {
        await Promise.all(
          ids.map((id) =>
            updateWorkerLocation(
              id,
              lat,
              lng,
              Number.isFinite(heading) ? heading : null
            )
          )
        );
        if (!cancelled) {
          setState((s) => ({ ...s, status: "sharing", lastSentAt: Date.now(), error: null }));
        }
      } catch (err) {
        console.error("Live location write failed:", err);
        last.current.at = 0; // retry on the next GPS fix
        if (!cancelled) {
          setState((s) => ({
            ...s,
            status: "error",
            error:
              err.code === "permission-denied"
                ? "Your location couldn't be saved. The Firestore rules are blocking updates to bookings."
                : "Couldn't send your location. We'll retry with the next GPS update.",
          }));
        }
      }
    };

    const onError = (err) => {
      if (err.code === 1) {
        setState((s) => ({
          ...s,
          status: "denied",
          error:
            "Location permission is blocked. Allow it in your browser settings so the customer can follow you.",
        }));
      } else {
        setState((s) => ({
          ...s,
          status: s.coords ? "sharing" : "starting",
          error: err.code === 3 ? "Waiting for a GPS signal…" : "Can't read your position right now.",
        }));
      }
    };

    const watchId = navigator.geolocation.watchPosition(onPosition, onError, {
      enableHighAccuracy: true,
      maximumAge: 2000,
      timeout: 20000,
    });

    return () => {
      cancelled = true;
      navigator.geolocation.clearWatch(watchId);
      document.removeEventListener("visibilitychange", onVisible);
      Promise.resolve(wakeLock?.release?.()).catch(() => {});
    };
  }, [key]);

  return state;
}
