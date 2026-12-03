import { useCallback, useEffect, useState } from "react";

const MESSAGES = {
  insecure:
    "Location only works on HTTPS or localhost. Open the site through a secure link.",
  unsupported: "This browser doesn't support location.",
  1: "Location access is blocked. Allow it in your browser's site settings, then try again.",
  2: "We couldn't work out where you are. Turn on GPS or Wi-Fi, then try again.",
  3: "Finding your position took too long. Try again from a spot with a clearer signal.",
};

function supportProblem() {
  if (typeof window === "undefined") return null;
  if (!window.isSecureContext) return MESSAGES.insecure;
  if (!navigator.geolocation) return MESSAGES.unsupported;
  return null;
}

/** One-shot customer location with clear, fixable error messages. */
export function useCurrentPosition() {
  const [state, setState] = useState(() => {
    const problem = supportProblem();
    return problem
      ? { position: null, status: "error", error: problem }
      : { position: null, status: "locating", error: null };
  });

  /** Only talks to the browser; state changes happen in its callbacks. */
  const request = useCallback(() => {
    const onSuccess = (pos) =>
      setState({
        position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        status: "ready",
        error: null,
      });

    const onFail = (err) =>
      setState((s) => ({
        ...s,
        status: err.code === 1 ? "denied" : "error",
        error: MESSAGES[err.code] || MESSAGES[2],
      }));

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        // High accuracy can time out indoors – retry once with network location.
        if (err.code === 1) return onFail(err);
        navigator.geolocation.getCurrentPosition(onSuccess, onFail, {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 60000,
        });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }, []);

  useEffect(() => {
    if (!supportProblem()) request();
  }, [request]);

  const retry = () => {
    const problem = supportProblem();
    if (problem) {
      setState({ position: null, status: "error", error: problem });
      return;
    }
    setState((s) => ({ ...s, status: "locating", error: null }));
    request();
  };

  return { ...state, retry };
}
