import { getFunctions, httpsCallable } from "firebase/functions";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";

import app, { auth, db } from "./firebase";

/**
 * Phone calls are placed by a Cloud Function (see /functions): it rings your phone, connects you
 * to the other person without showing either number, and records the call.
 */
const REGION = "asia-southeast1";
const functions = getFunctions(app, REGION);

export const requestCall = (bookingId) => httpsCallable(functions, "startMaskedCall")({ bookingId }).then((r) => r.data);

// ---- owner side ----
export const listenAllCalls = (onData, onError) =>
  onSnapshot(
    query(collection(db, "calls"), orderBy("createdAt", "desc"), limit(200)),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (e) => onError?.(e)
  );

/** Downloads the recording through the owner-only function and returns a playable URL. */
export const loadRecordingUrl = async (callId) => {
  const token = await auth.currentUser.getIdToken();
  const res = await fetch(`https://${REGION}-${app.options.projectId}.cloudfunctions.net/recordingAudio?callId=${encodeURIComponent(callId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Recording request failed (${res.status})`);
  return URL.createObjectURL(await res.blob());
};
