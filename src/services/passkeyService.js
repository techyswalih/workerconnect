import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

const call = (name, data = {}) => httpsCallable(functions, name)(data).then((r) => r.data);

const fromB64url = (value) => {
  const base64 = String(value).replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0)).buffer;
};
const toB64url = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

function publicKeyOptions(options) {
  const copy = { ...options, challenge: fromB64url(options.challenge) };
  if (copy.user?.id) copy.user = { ...copy.user, id: fromB64url(copy.user.id) };
  if (Array.isArray(copy.excludeCredentials)) copy.excludeCredentials = copy.excludeCredentials.map((item) => ({ ...item, id: fromB64url(item.id) }));
  if (Array.isArray(copy.allowCredentials)) copy.allowCredentials = copy.allowCredentials.map((item) => ({ ...item, id: fromB64url(item.id) }));
  return copy;
}

function serializeCredential(credential) {
  const response = credential.response;
  const result = {
    id: credential.id,
    rawId: toB64url(credential.rawId),
    type: credential.type,
    authenticatorAttachment: credential.authenticatorAttachment || null,
    clientExtensionResults: credential.getClientExtensionResults?.() || {},
    response: {
      clientDataJSON: toB64url(response.clientDataJSON),
    },
  };
  if (response.attestationObject) result.response.attestationObject = toB64url(response.attestationObject);
  if (response.authenticatorData) result.response.authenticatorData = toB64url(response.authenticatorData);
  if (response.signature) result.response.signature = toB64url(response.signature);
  if (response.userHandle) result.response.userHandle = toB64url(response.userHandle);
  if (response.getTransports) result.response.transports = response.getTransports();
  return result;
}

export const isPasskeySupported = () => Boolean(window.PublicKeyCredential && navigator.credentials);

export async function enrollWorkerPasskey() {
  if (!isPasskeySupported()) throw new Error("This browser or device does not support passkeys.");
  const { options } = await call("beginWorkerPasskeyEnrollment", { origin: window.location.origin });
  const credential = await navigator.credentials.create({ publicKey: publicKeyOptions(options) });
  if (!credential) throw new Error("Passkey enrollment was cancelled.");
  await call("finishWorkerPasskeyEnrollment", { response: serializeCredential(credential), origin: window.location.origin });
  return true;
}

export async function verifyPasskeyForBooking(bookingId) {
  if (!isPasskeySupported()) throw new Error("This browser or device does not support passkeys.");
  const { options } = await call("beginWorkerPasskeyAuthentication", { bookingId, origin: window.location.origin });
  const assertion = await navigator.credentials.get({ publicKey: publicKeyOptions(options) });
  if (!assertion) throw new Error("Passkey verification was cancelled.");
  await call("finishWorkerPasskeyAuthentication", { bookingId, response: serializeCredential(assertion), origin: window.location.origin });
  return true;
}

export async function getWorkerPasskeyStatus() {
  return call("getWorkerPasskeyStatus");
}
