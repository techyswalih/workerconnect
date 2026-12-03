import { useEffect, useState } from "react";

/**
 * A short cool-down after several wrong codes.
 * This is a courtesy against typos and casual guessing; the real check is in the database rules.
 */
export function useAttemptLimit(maxAttempts = 5, lockSeconds = 30) {
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!lockedUntil) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockedUntil) {
        setLockedUntil(0);
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const secondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;

  const recordFailure = () => {
    const next = fails + 1;
    if (next >= maxAttempts) {
      setFails(0);
      setNow(Date.now());
      setLockedUntil(Date.now() + lockSeconds * 1000);
    } else {
      setFails(next);
    }
    return maxAttempts - next;
  };

  return { locked: secondsLeft > 0, secondsLeft, recordFailure, attemptsLeft: maxAttempts - fails };
}
