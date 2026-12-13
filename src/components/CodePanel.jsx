import { FaCheckCircle, FaLock } from "react-icons/fa";

import { useBookingCodes } from "../hooks/useBookingCodes";
import { spaced } from "../utils/codes";

function Code({ label, hint, code, state }) {
  const active = state === "active";
  const used = state === "used";

  return (
    <div
      className={`rounded-2xl border p-3 text-center transition-colors ${
        active
          ? "border-gold-400 bg-gold-300/30"
          : used
            ? "border-[#8fcfb5] bg-[#e1f3ea]"
            : "border-line bg-paper"
      }`}
    >
      <p className="text-xs font-bold text-muted">{label}</p>

      {state === "locked" ? (
        <p className="mt-1 flex items-center justify-center gap-2 font-display text-2xl font-extrabold tracking-[0.2em] text-[#00F0FF]">
          <FaLock className="text-base" aria-hidden="true" /> ••• •••
        </p>
      ) : (
        <p
          className={`mt-1 font-display text-3xl font-extrabold tracking-[0.12em] tabular-nums ${
            used ? "text-ok" : "text-lagoon-900"
          }`}
          aria-label={`${label}: ${code.split("").join(" ")}`}
        >
          {spaced(code)}
        </p>
      )}

      <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted">
        {used && <FaCheckCircle className="text-ok" aria-hidden="true" />}
        {hint}
      </p>
    </div>
  );
}

/** The two codes in the customer's area. The end code unlocks once the work has started. */
export default function CodePanel({ booking }) {
  const { codes, loaded, error } = useBookingCodes(booking.id);
  const started = booking.status === "started";
  const name = booking.workerName || "the worker";

  if (!loaded) return <div className="skeleton mt-4 h-24 rounded-2xl" aria-hidden="true" />;

  if (error || !codes) {
    return (
      <p role="alert" className="mt-4 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
        {error
          ? "Your codes couldn't be loaded. Publish the latest firestore.rules, then reload."
          : "This older request has no codes. Cancel it and book again."}
      </p>
    );
  }

  return (
    <section className="mt-4" aria-label="Your codes">
      <div className="grid grid-cols-2 gap-3">
        <Code
          label="Start code"
          code={codes.startCode}
          state={started ? "used" : "active"}
          hint={started ? "Used" : `Tell ${name} when they arrive`}
        />
        <Code
          label="End code"
          code={codes.endCode}
          state={started ? "active" : "locked"}
          hint={started ? `Tell ${name} when the work is done` : "Shows when work starts"}
        />
      </div>
      <p className="mt-2 text-xs text-muted">
        Only give a code to {name} in person, and only when the time is right.
      </p>
    </section>
  );
}
