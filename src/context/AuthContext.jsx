import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../services/firebase";
import { refreshAuthUser } from "../services/auth";
import { getUser } from "../services/firestore";

/** Profile + whether this account is listed in the "admins" collection. */
async function loadProfile(uid) {
  const profile = await getUser(uid);

  const isAdmin = await getDoc(doc(db, "admins", uid))
    .then((snap) => snap.exists())
    .catch(() => false); // not an owner, or the rules say no

  return profile ? { ...profile, isAdmin } : isAdmin ? { isAdmin } : null;
}

const AuthContext = createContext({
  user: null,
  profile: null,
  role: null,
  loading: true,
  emailVerified: false,
  refreshProfile: async () => {},
  refreshUser: async () => null,
});

/**
 * Waits for Firebase to restore the session before anything renders.
 * (auth.currentUser is null for a moment after a page refresh, which is
 * why protected pages used to bounce you back to /login on reload.)
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);
  // Only the most recent profile request may update state (avoids stale overwrites
  // while a brand-new account is still being saved).
  const request = useRef(0);

  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      const id = ++request.current;
      if (firebaseUser) setLoading(true); // hold the screen until we know who this is
      setUser(firebaseUser);
      setEmailVerified(!!firebaseUser?.emailVerified);

      // Unverified emails can't read or write the database, so don't even try.
      let next = null;
      if (firebaseUser?.emailVerified) {
        try {
          next = await loadProfile(firebaseUser.uid);
        } catch (error) {
          console.error("Could not load profile:", error);
        }
      }

      if (id === request.current) {
        setProfile(next);
        setLoading(false);
      }
    });
  }, []);

  /** Call after saving a brand-new profile so the app sees the right role. */
  const refreshProfile = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) return null;
    const id = ++request.current;
    const fresh = await loadProfile(current.uid);
    if (id === request.current) {
      setUser(current);
      setProfile(fresh);
      setLoading(false);
    }
    return fresh;
  }, []);

  /** Re-checks the inbox confirmation, and loads the profile once it's confirmed. */
  const refreshUser = useCallback(async () => {
    const current = await refreshAuthUser();
    if (!current) return null;

    const id = ++request.current;
    setUser(current);
    setEmailVerified(current.emailVerified);

    let fresh = null;
    if (current.emailVerified) fresh = await loadProfile(current.uid).catch(() => null);

    if (id === request.current) {
      if (current.emailVerified) setProfile(fresh);
      setLoading(false); // never leave the screen waiting if another check overlapped
    }
    return current;
  }, []);

  const role = user
    ? profile?.isAdmin
      ? "admin"
      : profile?.role === "worker"
        ? "worker"
        : "customer"
    : null;

  return (
    <AuthContext.Provider value={{ user, profile, role, loading, emailVerified, refreshProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
