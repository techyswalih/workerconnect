import { useEffect } from "react";
import { createPortal } from "react-dom";

import { Spinner } from "./Loader";

/** "Are you sure?" dialog. Rendered into <body> so it always covers the whole screen. */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Yes, continue",
  cancelLabel = "Keep it",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}) {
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
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="sheet-in w-full max-w-sm rounded-3xl bg-white p-6 shadow-float"
      >
        <h2 id="confirm-title" className="text-xl font-extrabold text-lagoon-900">
          {title}
        </h2>
        <p id="confirm-message" className="mt-2 text-sm text-muted">
          {message}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onCancel} disabled={busy} autoFocus className="btn btn-outline">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={busy} className={`btn ${danger ? "btn-danger" : "btn-primary"}`}>
            {busy && <Spinner />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
