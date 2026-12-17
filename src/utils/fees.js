import { toMillis } from "./time";

export const PLATFORM_COMMISSION_RATE = 0.05; // 5% of the agreed service amount for each completed job

/** Calculate a 5% commission, rounded to the nearest paise. */
export function calculatePlatformCommission(serviceAmount) {
  const amount = Math.max(0, Number(serviceAmount) || 0);
  return Math.round((amount * PLATFORM_COMMISSION_RATE + Number.EPSILON) * 100) / 100;
}
export const MAX_UNPAID_JOBS = 3; // after this many unpaid fees, new jobs are paused
export const OWNER_UPI = "8590980917@fam";
export const OWNER_NAME = "WorkerConnect";

/**
 * Where workers in each country pay the platform commission.
 * India uses the UPI ID above. For another country add an entry, e.g. for Malaysia:
 *   MY: { id: "your DuitNow ID or bank account number", holder: "WorkerConnect Sdn Bhd", qr: "/duitnow-qr.png" }
 * (put the QR image in /public). Countries without an entry fall back to UPI with the amount shown in INR.
 */
export const OWNER_PAYMENTS = {};

/** A payment reference (UTR / transaction ID) is letters and digits only. */
export const validRef = (ref) => /^[A-Za-z0-9]{8,30}$/.test(String(ref).trim());

/** Opens the worker's UPI app with the owner's ID, the amount and a note already filled in. */
export function upiLink(amount, note) {
  return (
    `upi://pay?pa=${OWNER_UPI}` +
    `&pn=${encodeURIComponent(OWNER_NAME)}` +
    `&am=${Number(amount).toFixed(2)}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent(note.slice(0, 50))}`
  );
}

/** Splits fees by where they are in the payment journey. */
export function summarizeFees(fees) {
  const due = fees.filter((f) => f.status === "due");
  const reported = fees.filter((f) => f.status === "reported");
  const received = fees.filter((f) => f.status === "received");
  const sum = (list) => list.reduce((total, f) => total + (Number(f.amount) || 0), 0);

  return {
    due,
    reported,
    received,
    dueAmount: sum(due),
    reportedAmount: sum(reported),
    receivedAmount: sum(received),
  };
}

export const newestFirst = (a, b) =>
  toMillis(b.createdAt, Number.MAX_SAFE_INTEGER) - toMillis(a.createdAt, Number.MAX_SAFE_INTEGER);
