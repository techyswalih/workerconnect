import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { Spinner } from "./Loader";

export const CANCEL_REASONS = [
  "Changed my mind",
  "Found someone else",
  "Booked by mistake",
  "Worker is taking too long",
  "Price or schedule changed",
  "Other",
];

/** Cancel dialog that asks why (like Uber / Swiggy), so the reason can be shown to the worker and the owner. */
export default function CancelDialog({ title, message, busy = false, onConfirm, onCancel }) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-ink/60 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <div role="alertdialog" aria-modal="true" aria-labelledby="cancel-title" className="sheet-in w-full max-w-sm rounded-3xl bg-white p-6 shadow-float">
        <h2 id="cancel-title" className="text-xl font-extrabold text-lagoon-900">{title}</h2>
        <p className="mt-2 text-sm text-muted">{message}</p>

        <fieldset className="mt-4">
          <legend className="text-sm font-bold">Why are you cancelling?</legend>
          <div className="mt-2 space-y-1.5">
            {CANCEL_REASONS.map((r) => (
              <label key={r} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${reason === r ? "border-lagoon-700 bg-lagoon-50 font-semibold" : "border-line"}`}>
                <input type="radio" name="cancel-reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-[#1a1613]" />
                {r}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onCancel} disabled={busy} autoFocus className="btn btn-outline">Keep request</button>
          <button onClick={() => onConfirm(reason || "No reason given")} disabled={busy} className="btn btn-danger">
            {busy && <Spinner />} Yes, cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
