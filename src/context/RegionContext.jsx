import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { useAuth } from "./AuthContext";
import { updateUser } from "../services/firestore";
import {
  BASE_CURRENCY,
  DEFAULT_COUNTRY,
  FALLBACK_RATES,
  REGIONS,
  detectCountry,
  exampleAmount,
  formatDate,
  formatDateTime,
  formatDayMonth,
  formatDistanceIn,
  formatMoney,
  formatSchedule,
  formatTime,
  formatWeekday,
  fromBase,
  getRegion,
  normalizePhone,
  todayIn,
  toBase,
} from "../utils/regions";

const COUNTRY_KEY = "wc_country";
const RATES_KEY = "wc_fx_rates";
const RATES_TTL = 12 * 60 * 60 * 1000; // refresh live rates twice a day
const RATES_URL = `https://open.er-api.com/v6/latest/${BASE_CURRENCY}`;

const readStored = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStored = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the choice just lasts for this visit */
  }
};

const initialCountry = () => {
  const saved = readStored(COUNTRY_KEY);
  return saved && REGIONS[saved] ? saved : detectCountry();
};

const initialRates = () => {
  try {
    const cached = JSON.parse(readStored(RATES_KEY) || "null");
    if (cached?.rates?.MYR) return { rates: { ...FALLBACK_RATES, ...cached.rates }, at: cached.at, source: "cached" };
  } catch {
    /* ignore a corrupt cache */
  }
  return { rates: FALLBACK_RATES, at: 0, source: "indicative" };
};

const RegionContext = createContext(null);

/**
 * Holds the selected country and everything that depends on it.
 * Signed-out visitors: remembered on this device. Signed-in users: also saved on their profile.
 */
export function RegionProvider({ children }) {
  const { user, profile } = useAuth();
  const [device, setDevice] = useState(initialCountry); // remembered on this device
  const [choice, setChoice] = useState(null); // an explicit pick made in this session: { uid, code }
  const [fx, setFx] = useState(initialRates);

  // Which country is active:
  //   1. what this person just picked (while signed in as the same account / while signed out),
  //   2. otherwise the country saved on their profile,
  //   3. otherwise what this device remembers or guessed from its time zone.
  const uid = user?.uid || null;
  const picked = choice && choice.uid === uid ? choice.code : null;
  const saved = profile?.country && REGIONS[profile.country] ? profile.country : null;
  const country = picked || saved || device;

  // Live exchange rates (free public API). Any failure keeps the indicative table.
  useEffect(() => {
    if (fx.source !== "indicative" && Date.now() - fx.at < RATES_TTL) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    fetch(RATES_URL, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("rates unavailable"))))
      .then((data) => {
        if (data?.result !== "success" || !data.rates?.MYR) throw new Error("bad rates");
        const picked = {};
        Object.keys(FALLBACK_RATES).forEach((c) => {
          if (Number(data.rates[c]) > 0) picked[c] = Number(data.rates[c]);
        });
        const next = { rates: { ...FALLBACK_RATES, ...picked, INR: 1 }, at: Date.now(), source: "live" };
        writeStored(RATES_KEY, JSON.stringify({ rates: next.rates, at: next.at }));
        setFx(next);
      })
      .catch(() => {
        /* offline or blocked: keep what we have */
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // run once on load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCountry = useCallback(
    (code) => {
      if (!REGIONS[code]) return;
      setDevice(code);
      setChoice({ uid, code });
      writeStored(COUNTRY_KEY, code);
      if (user && profile && profile.role) updateUser(user.uid, { country: code }).catch(() => {});
    },
    [user, profile, uid]
  );

  const value = useMemo(() => {
    const region = getRegion(country || DEFAULT_COUNTRY);
    const { rates } = fx;
    return {
      region,
      country: region.code,
      setCountry,
      rates,
      rateSource: fx.source,
      /** stored INR amount -> "RM 21.35" */
      money: (inr, options) => formatMoney(inr, region, rates, options),
      /** stored INR amount -> number in the local currency */
      local: (inr) => fromBase(inr, region, rates),
      /** number typed in the local currency -> INR amount to store */
      toStored: (typed) => toBase(typed, region, rates),
      example: (inr) => exampleAmount(inr, region, rates),
      date: (v, options) => formatDate(v, region, options),
      time: (v) => formatTime(v, region),
      dateTime: (v) => formatDateTime(v, region),
      weekday: (v) => formatWeekday(v, region),
      dayMonth: (v) => formatDayMonth(v, region),
      schedule: (booking) => formatSchedule(booking, region),
      today: () => todayIn(region),
      distance: (km) => formatDistanceIn(km, region),
      phone: (raw) => normalizePhone(raw, region),
    };
  }, [country, fx, setCountry]);

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRegion() {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion must be used inside <RegionProvider>");
  return ctx;
}
