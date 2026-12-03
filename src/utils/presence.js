import { toMillis } from "./time";

// A worker counts as online only while their open dashboard keeps checking in.
// It checks in every minute, so 4 minutes of silence means they closed the app.
export const ONLINE_WINDOW_MS = 4 * 60 * 1000;

/** True when the worker switched Online on AND has checked in recently. */
export function isOnline(worker, now = Date.now()) {
  if (worker?.available !== true) return false;
  const seen = toMillis(worker.lastSeen);
  return !!seen && now - seen < ONLINE_WINDOW_MS;
}
