import { useEffect, useId, useRef, useState } from "react";
import { FaChevronDown, FaGlobeAsia } from "react-icons/fa";

import { useRegion } from "../context/RegionContext";
import { useNow } from "../hooks/useNow";
import { REGION_LIST, clockText, getRegion } from "../utils/regions";

/** "3:42 pm MYT" that keeps ticking, in the selected country's time zone. */
export function LiveClock({ className = "" }) {
  const { region } = useRegion();
  const now = useNow(15000);
  return (
    <span className={className} aria-label={`Local time in ${region.name}`}>
      {clockText(region, now)}
    </span>
  );
}

/**
 * Country selector.
 *  variant="field"   : a labelled form field for sign-up (value/onChange optional; falls back to the global choice)
 *  variant="compact" : a small dropdown for the navigation bar
 */
export default function RegionPicker({ variant = "compact", value, onChange, label = "Country", up = false }) {
  const { country, setCountry } = useRegion();
  const id = useId();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  const current = getRegion(value || country);

  const pick = (code) => {
    if (onChange) onChange(code);
    else setCountry(code);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (variant === "field") {
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
          {label}
        </label>
        <div className="relative">
          <FaGlobeAsia aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
          <select id={id} value={current.code} onChange={(e) => pick(e.target.value)} className="field pl-10">
            {REGION_LIST.map((r) => (
              <option key={r.code} value={r.code}>
                {r.flag} {r.name} ({r.currency})
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Prices will show in <b className="text-ink">{current.currency} ({current.symbol})</b>, times in{" "}
          <b className="text-ink">{current.tzShort}</b>, phone code <b className="text-ink">{current.dial}</b>. The language stays the
          same.
        </p>
      </div>
    );
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country and currency: ${current.name}, ${current.currency}. Change`}
        className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-bold text-ink transition-colors hover:border-lagoon-500"
      >
        <span aria-hidden="true">{current.flag}</span>
        <span>{current.currency}</span>
        <FaChevronDown aria-hidden="true" className="text-[0.65rem] text-muted" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Choose country"
          className={`sheet-in absolute right-0 z-50 max-h-[60vh] ${up ? "bottom-full mb-2" : "mt-2"} w-72 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-float`}
        >
          {REGION_LIST.map((r) => (
            <li key={r.code} role="option" aria-selected={r.code === current.code}>
              <button
                type="button"
                onClick={() => pick(r.code)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-lagoon-50 ${
                  r.code === current.code ? "bg-lagoon-50 font-bold" : ""
                }`}
              >
                <span className="text-lg" aria-hidden="true">{r.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{r.name}</span>
                  <span className="block text-xs text-muted">
                    {r.currency} ({r.symbol}) · {r.tzShort}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
