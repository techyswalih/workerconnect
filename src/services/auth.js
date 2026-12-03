import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from "firebase/auth";

import { auth } from "./firebase";

export const signupUser = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);

export const loginUser = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

/** Opens Google's account chooser. Resolves with the signed-in user. */
export const loginWithGoogle = () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
};

/** Emails a "confirm your address" link. After confirming, the link leads back to /verify-email. */
export const sendVerification = (user) =>
  sendEmailVerification(user, { url: `${window.location.origin}/verify-email` });

export const setDisplayName = (user, name) => updateProfile(user, { displayName: name });

/**
 * Asks Firebase whether the email has been confirmed yet.
 * The token is refreshed too, because the database rules read "email_verified" from it.
 */
export const refreshAuthUser = async () => {
  const current = auth.currentUser;
  if (!current) return null;
  await current.reload();
  await current.getIdToken(true);
  return auth.currentUser;
};

export const resetPassword = (email) => sendPasswordResetEmail(auth, email);

export const logoutUser = () => signOut(auth);
