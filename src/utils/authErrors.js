const MESSAGES = {
  // --- Firebase Authentication ---
  "auth/invalid-credential": "That email and password don't match. Check them and try again.",
  "auth/user-not-found": "No account uses that email.",
  "auth/wrong-password": "That password isn't right.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-password": "Enter your password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/email-already-in-use": "That email already has an account. Try logging in instead.",
  "auth/weak-password": "Choose a password with at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/operation-not-allowed":
    "This sign-in method is switched off for the Firebase project. In the Firebase Console open Authentication > Sign-in method and enable it (Email/Password or Google).",
  "auth/popup-closed-by-user": "", // they just closed the window: nothing to report
  "auth/cancelled-popup-request": "",
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/account-exists-with-different-credential":
    "This email already has an account that uses a different sign-in method. Log in the way you signed up.",
  "auth/invalid-api-key":
    "The Firebase API key in src/services/firebase.js isn't valid. Copy the config again from Firebase project settings.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    "The Firebase API key in src/services/firebase.js isn't valid. Copy the config again from Firebase project settings.",
  "auth/unauthorized-domain":
    "This site's address isn't allowed. In the Firebase Console open Authentication > Settings > Authorized domains and add it.",
  "auth/configuration-not-found":
    "Authentication isn't set up for this Firebase project. Open Authentication in the Firebase Console and click Get started.",
};

/**
 * Turns any Firebase error into a sentence that says what actually went wrong.
 * `step` is "read" or "write" for database errors.
 */
export function explainError(err, step = "write") {
  const code = err?.code || "";

  if (code === "permission-denied" || code === "firestore/permission-denied") {
    return step === "read"
      ? "You're logged in, but the database refused to read your profile. The Firestore rules are blocking the “users” collection. In the Firebase Console open Firestore > Rules and publish the rules from firestore.rules (test-mode rules expire after 30 days)."
      : "The database refused to save your details. The Firestore rules are blocking writes. In the Firebase Console open Firestore > Rules and publish the rules from firestore.rules (test-mode rules expire after 30 days). It can also mean your email isn't verified yet.";
  }
  if (code === "unavailable") {
    return "Can't reach the database right now. Check your internet connection and try again.";
  }
  if (code === "failed-precondition" || code === "not-found") {
    return "Firestore isn't set up for this project yet. Open Firestore Database in the Firebase Console and create a database.";
  }

  if (code in MESSAGES) return MESSAGES[code];

  // Unknown: show the real code so it can be looked up, never a vague message.
  return `Something unexpected happened (${code || err?.message || "unknown error"}). Try again, and if it keeps happening send this message to support.`;
}
