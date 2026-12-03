import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaKey, FaTimes } from "react-icons/fa";

import CodeInput from "../CodeInput";
import { Spinner } from "../Loader";
import { startWork } from "../../services/bookingService";
import { useAttemptLimit } from "../../hooks/useAttemptLimit";
import { CODE_LENGTH, isCode } from "../../utils/codes";

/** Worker has arrived: the customer reads out their start code, the worker types it in. */
export default function StartJobModal({ booking, onClose, onDone }) {
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const limit = useAttemptLimit();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  const submit = async (value = code) => {
    if (!isCode(value) || saving || limit.locked) return;
    setSaving(true);
    setError("");
    try {
      await startWork(booking.id, value);
      toast.success("Job started. Good luck!");
      onDone();
    } catch (err) {
      console.error(err);
      setCode("");
      setSaving(false);
      if (err.code === "permission-denied") {
        setError("Firebase blocked this update. Publish the latest firestore.rules and confirm the customer gave you the START code for this booking.");
      } else {
        setError("Couldn't reach the server. Check your connection and try again.");
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-ink/60 p-0 sm:place-items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Start job"
        className="sheet-in w-full max-w-md rounded-t-3xl bg-white p-6 shadow-float sm:rounded-3xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-plum-700 text-xl text-saffron-300">
            <FaKey aria-hidden="true" />
          </span>
          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-paper"
          >
            <FaTimes />
          </button>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold text-plum-900">Enter the start code</h2>
        <p className="mt-1 text-sm text-muted">
          You can only start once you've arrived. Ask <b className="text-ink">{booking.customerName || "the customer"}</b>{" "}
          for the {CODE_LENGTH}-digit start code shown in their app.
        </p>

        <div className="mt-6">
          <CodeInput
            label="Start code"
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            onComplete={submit}
            disabled={saving || limit.locked}
            invalid={!!error}
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}
        {limit.locked && (
          <p role="status" className="mt-3 text-center text-sm font-semibold text-muted">
            Try again in {limit.secondsLeft}s
          </p>
        )}

        <button
          onClick={() => submit()}
          disabled={!isCode(code) || saving || limit.locked}
          className="btn btn-plum btn-lg mt-6 w-full"
        >
          {saving && <Spinner />} {saving ? "Checking…" : "Start job"}
        </button>
      </div>
    </div>
  );
}
