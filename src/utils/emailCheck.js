// Throw-away inbox services. Blocking them is only a speed bump (the list can never be complete);
// the real protection is the verification link, which proves the person owns the inbox.
const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "10minutemail.com", "tempmail.com",
  "temp-mail.org", "yopmail.com", "trashmail.com", "getnada.com", "sharklasers.com",
  "dispostable.com", "maildrop.cc", "throwawaymail.com", "fakeinbox.com", "mintemail.com",
  "moakt.com", "tempail.com", "emailondeck.com", "mohmal.com", "burnermail.io",
]);

/** Returns a message if the address looks wrong, or "" if it's fine. */
export function validateEmail(value) {
  const email = String(value || "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return "That email address doesn't look right.";
  }
  if (DISPOSABLE.has(email.split("@")[1])) {
    return "Please use your real email address. Temporary inboxes aren't accepted.";
  }
  return "";
}
