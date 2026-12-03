/**
 * Regions: country, currency, time zone, distance unit, phone code and local payment method.
 *
 * HOW MONEY WORKS
 * Every amount stored in Firestore (worker rates, offers, fees) is kept in ONE base currency (INR),
 * exactly as before, so old data and the Firestore rules keep working.
 * What a person SEES is converted into the currency of the country they selected:
 *   money(500)  ->  "RM 21.35"  (Malaysia)   /   "₹500" (India)
 * What a person TYPES (a rate, an offer, a tip) is converted back into INR before saving.
 *
 * Text is never translated. Only money, dates, times, distance units and phone codes change.
 */

export const BASE_CURRENCY = "INR";
export const DEFAULT_COUNTRY = "IN";

/**
 * Indicative rates: how many units of each currency equal 1 INR.
 * The app tries to download live rates (see RegionContext) and falls back to this table when offline.
 * Update these numbers before a demo if you want them to match today's market.
 */
export const FALLBACK_RATES = {
  INR: 1,
  MYR: 0.0427,
  SGD: 0.0136,
  IDR: 175,
  THB: 0.34,
  AED: 0.0386,
  GBP: 0.0079,
  USD: 0.0105,
  AUD: 0.016,
};

/** `payment.name` is the local instant-payment / wallet method shown wherever the app talks about paying. */
export const REGIONS = {
  IN: {
    code: "IN", name: "India", flag: "🇮🇳",
    currency: "INR", symbol: "₹", locale: "en-IN",
    timeZone: "Asia/Kolkata", tzShort: "IST",
    dial: "+91", distanceUnit: "km", emergency: "112",
    tax: { name: "GST", rate: 0.18 },
    payment: { id: "upi", name: "UPI", wallets: "UPI (GPay, PhonePe, Paytm)" },
    dayHours: 8,
  },
  MY: {
    code: "MY", name: "Malaysia", flag: "🇲🇾",
    currency: "MYR", symbol: "RM", locale: "en-MY",
    timeZone: "Asia/Kuala_Lumpur", tzShort: "MYT",
    dial: "+60", distanceUnit: "km", emergency: "999",
    tax: { name: "SST", rate: 0.08 },
    payment: { id: "duitnow", name: "DuitNow QR", wallets: "DuitNow QR, Touch 'n Go, GrabPay" },
    dayHours: 8,
  },
  SG: {
    code: "SG", name: "Singapore", flag: "🇸🇬",
    currency: "SGD", symbol: "S$", locale: "en-SG",
    timeZone: "Asia/Singapore", tzShort: "SGT",
    dial: "+65", distanceUnit: "km", emergency: "999",
    tax: { name: "GST", rate: 0.09 },
    payment: { id: "paynow", name: "PayNow", wallets: "PayNow, GrabPay" },
    dayHours: 8,
  },
  ID: {
    code: "ID", name: "Indonesia", flag: "🇮🇩",
    currency: "IDR", symbol: "Rp", locale: "en-ID",
    timeZone: "Asia/Jakarta", tzShort: "WIB",
    dial: "+62", distanceUnit: "km", emergency: "112",
    tax: { name: "PPN", rate: 0.11 },
    payment: { id: "qris", name: "QRIS", wallets: "QRIS, GoPay, OVO" },
    dayHours: 8,
  },
  TH: {
    code: "TH", name: "Thailand", flag: "🇹🇭",
    currency: "THB", symbol: "฿", locale: "en-TH",
    timeZone: "Asia/Bangkok", tzShort: "ICT",
    dial: "+66", distanceUnit: "km", emergency: "191",
    tax: { name: "VAT", rate: 0.07 },
    payment: { id: "promptpay", name: "PromptPay", wallets: "PromptPay, TrueMoney" },
    dayHours: 8,
  },
  AE: {
    code: "AE", name: "United Arab Emirates", flag: "🇦🇪",
    currency: "AED", symbol: "AED", locale: "en-AE",
    timeZone: "Asia/Dubai", tzShort: "GST",
    dial: "+971", distanceUnit: "km", emergency: "999",
    tax: { name: "VAT", rate: 0.05 },
    payment: { id: "card", name: "Card / Apple Pay", wallets: "Card, Apple Pay" },
    dayHours: 8,
  },
  GB: {
    code: "GB", name: "United Kingdom", flag: "🇬🇧",
    currency: "GBP", symbol: "£", locale: "en-GB",
    timeZone: "Europe/London", tzShort: "UK",
    dial: "+44", distanceUnit: "mi", emergency: "999",
    tax: { name: "VAT", rate: 0.2 },
    payment: { id: "card", name: "Card / Apple Pay", wallets: "Card, Apple Pay, Google Pay" },
    dayHours: 8,
  },
  US: {
    code: "US", name: "United States", flag: "🇺🇸",
    currency: "USD", symbol: "$", locale: "en-US",
    timeZone: "America/New_York", tzShort: "ET",
    dial: "+1", distanceUnit: "mi", emergency: "911",
    tax: { name: "Sales tax", rate: 0 },
    payment: { id: "card", name: "Card / Venmo", wallets: "Card, Apple Pay, Venmo, Zelle" },
    dayHours: 8,
  },
  AU: {
    code: "AU", name: "Australia", flag: "🇦🇺",
    currency: "AUD", symbol: "A$", locale: "en-AU",
    timeZone: "Australia/Sydney", tzShort: "AET",
    dial: "+61", distanceUnit: "km", emergency: "000",
    tax: { name: "GST", rate: 0.1 },
    payment: { id: "card", name: "Card / PayID", wallets: "Card, Apple Pay, PayID" },
    dayHours: 8,
  },
};

export const REGION_LIST = Object.values(REGIONS);

export const getRegion = (code) => REGIONS[code] || REGIONS[DEFAULT_COUNTRY];

/** Best guess of the visitor's country from the device's time zone (used only the very first time). */
export function detectCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const exact = REGION_LIST.find((r) => r.timeZone === tz);
    if (exact) return exact.code;
    if (tz === "Asia/Calcutta") return "IN";
    if (tz === "Asia/Kuching") return "MY";
    if (tz.startsWith("America/")) return "US";
    if (tz.startsWith("Australia/")) return "AU";
  } catch {
    /* fall through */
  }
  return DEFAULT_COUNTRY;
}

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

const round = (n, dp) => {
  const f = 10 ** dp;
  return Math.round((Number(n) + Number.EPSILON) * f) / f;
};

const rateFor = (region, rates) => Number((rates || FALLBACK_RATES)[region.currency]) || FALLBACK_RATES[region.currency] || 1;

/** Stored (INR) amount -> number in the region's currency. */
export const fromBase = (amountInr, region, rates) => Number(amountInr || 0) * rateFor(region, rates);

/** Number typed in the region's currency -> stored (INR) amount. */
export const toBase = (amountLocal, region, rates) => round(Number(amountLocal || 0) / rateFor(region, rates), 4);

/** "RM 21.35", "₹500", "Rp 87,500". Whole amounts drop the decimals. */
export function formatMoney(amountInr, region, rates, { sign = false } = {}) {
  const value = fromBase(amountInr, region, rates);
  const noDecimals = ["IDR", "JPY", "KRW", "VND"].includes(region.currency);
  const rounded = noDecimals ? Math.round(value) : round(value, 2);
  const whole = Number.isInteger(rounded);
  let text;
  try {
    text = new Intl.NumberFormat(region.locale, {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: noDecimals ? 0 : 2,
    }).format(Math.abs(rounded));
  } catch {
    text = String(Math.abs(rounded));
  }
  const symbol = region.symbol.length > 1 ? `${region.symbol} ` : region.symbol;
  const prefix = rounded < 0 ? "-" : sign && rounded > 0 ? "+" : "";
  return `${prefix}${symbol}${text}`;
}

/** Placeholder text for an amount input, e.g. "e.g. 25". */
export const exampleAmount = (inr, region, rates) => {
  const v = fromBase(inr, region, rates);
  return String(v >= 100 ? Math.round(v / 5) * 5 : Math.round(v));
};

// ---------------------------------------------------------------------------
// Time
// ---------------------------------------------------------------------------

const toDate = (value) => {
  if (value == null || value === "") return null;
  if (typeof value.toMillis === "function") return new Date(value.toMillis());
  if (typeof value.toDate === "function") return value.toDate();
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const fmt = (region, options, value) => {
  const d = toDate(value);
  if (!d) return "";
  try {
    return new Intl.DateTimeFormat(region.locale, { timeZone: region.timeZone, ...options }).format(d);
  } catch {
    return d.toLocaleString();
  }
};

export const formatDate = (value, region, options = { day: "numeric", month: "short", year: "numeric" }) => fmt(region, options, value);
export const formatTime = (value, region) => fmt(region, { hour: "numeric", minute: "2-digit" }, value);
export const formatDateTime = (value, region) =>
  fmt(region, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }, value);
export const formatWeekday = (value, region) => fmt(region, { weekday: "short" }, value);
export const formatDayMonth = (value, region) => fmt(region, { day: "numeric", month: "short" }, value);

/** Today's date in the region's time zone as YYYY-MM-DD (for <input type="date" min=...>). */
export function todayIn(region, now = Date.now()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: region.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
  } catch {
    return new Date(now).toISOString().slice(0, 10);
  }
}

/** Short live clock for the navbar, e.g. "3:42 pm MYT". */
export const clockText = (region, now = Date.now()) => `${formatTime(now, region)} ${region.tzShort}`;

function tzOffsetMs(utcMs, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(utcMs)).map((p) => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** Wall-clock date + time in a given time zone -> the real instant (ms). */
export function zonedToInstant(dateStr, timeStr, timeZone) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  const [hh, mm] = String(timeStr || "00:00").split(":").map(Number);
  if (![y, m, d, hh, mm].every(Number.isFinite)) return null;
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  try {
    let ts = guess - tzOffsetMs(guess, timeZone);
    ts = guess - tzOffsetMs(ts, timeZone);
    return ts;
  } catch {
    return guess;
  }
}

/**
 * A booking's requested slot, shown in the VIEWER's time zone.
 * The customer picked the slot in their own country's time (saved as scheduledTz); older bookings are India time.
 */
export function formatSchedule(booking, region) {
  if (!booking?.scheduledDate) return "Not scheduled";
  const instant = zonedToInstant(booking.scheduledDate, booking.scheduledTime, booking.scheduledTz || "Asia/Kolkata");
  if (instant == null) return `${booking.scheduledDate} ${booking.scheduledTime || ""}`.trim();
  const day = fmt(region, { weekday: "short", day: "numeric", month: "short", year: "numeric" }, instant);
  return booking.scheduledTime ? `${day}, ${formatTime(instant, region)} ${region.tzShort}` : day;
}

// ---------------------------------------------------------------------------
// Distance
// ---------------------------------------------------------------------------

const KM_PER_MILE = 1.609344;

export function formatDistanceIn(km, region) {
  if (km == null || Number.isNaN(km)) return "–";
  if (region.distanceUnit === "mi") {
    const mi = km / KM_PER_MILE;
    if (mi < 0.1) return `${Math.max(10, Math.round((km * 3280.84) / 10) * 10)} ft`;
    return `${mi.toFixed(1)} mi`;
  }
  if (km < 1) return `${Math.max(10, Math.round(km * 100) * 10)} m`;
  return `${km.toFixed(1)} km`;
}

// ---------------------------------------------------------------------------
// Phone
// ---------------------------------------------------------------------------

/** "012 345 6789" + Malaysia -> "+60123456789". Numbers that already start with + or 00 are kept. */
export function normalizePhone(raw, region) {
  const text = String(raw || "").trim();
  if (!text) return "";
  const digits = text.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `+${digits.slice(1).replace(/\D/g, "")}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  const national = digits.replace(/\D/g, "").replace(/^0+/, "");
  return `${region.dial}${national}`;
}

export const validPhone = (raw, region) => /^\+\d{8,15}$/.test(normalizePhone(raw, region));
