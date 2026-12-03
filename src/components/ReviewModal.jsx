import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaStar, FaTimes } from "react-icons/fa";

import Avatar from "./Avatar";
import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { submitReview } from "../services/reviewService";

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];
const TAGS = ["On time", "Polite", "Neat work", "Fair price", "Great communication", "Went the extra mile"];
// Suggested tips, as a share of one day of a typical rate (in the base currency): about 2%, 4% and 8% of a daily rate.
const TIP_STEPS = [10, 20, 40];

/** Pops up for the customer after a worker completes a job. */
export default function ReviewModal({ booking, onClose, onDone }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const { money, toStored, region } = useRegion();
  const [tags, setTags] = useState([]);
  const [tip, setTip] = useState(0); // base currency
  const [customTip, setCustomTip] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  const shown = hover || rating;

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await submitReview(booking, rating, comment, { tags, tip });
      toast.success("Thanks for your review!");
      onDone?.();
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "The database refused the review. Publish the latest firestore.rules in the Firebase Console."
          : "Couldn't send your review. Check your connection and try again."
      );
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-ink/60 sm:place-items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Rate ${booking.workerName}`}
        className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-float sm:rounded-3xl sm:p-8"
      >
        <button
          onClick={onClose}
          disabled={saving}
          aria-label="Skip for now"
          className="float-right grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
        >
          <FaTimes />
        </button>

        <div className="flex flex-col items-center text-center">
          <Avatar name={booking.workerName} profession={booking.workerProfession} size={72} />
          <h2 className="mt-4 text-2xl font-extrabold text-lagoon-900">How was {booking.workerName}?</h2>
          <p className="mt-1 text-sm text-muted">Your job is complete. Your rating helps other customers choose.</p>
        </div>

        <div className="mt-6 flex justify-center gap-1" role="radiogroup" aria-label="Star rating">
          {LABELS.map((label, i) => {
            const n = i + 1;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} ${n === 1 ? "star" : "stars"}: ${label}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onFocus={() => setHover(n)}
                onBlur={() => setHover(0)}
                disabled={saving}
                className={`grid h-14 w-14 place-items-center rounded-2xl text-4xl transition-transform hover:-translate-y-0.5 ${
                  n <= shown ? "text-gold-500" : "text-line"
                } ${n === rating ? "pop" : ""}`}
              >
                <FaStar aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <p className="mt-1 h-6 text-center text-sm font-bold text-lagoon-800" aria-live="polite">
          {shown ? LABELS[shown - 1] : "Tap a star"}
        </p>

        {rating > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Compliments">
            {TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                disabled={saving}
                aria-pressed={tags.includes(tag)}
                onClick={() => setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : t.length < 5 ? [...t, tag] : t))}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${tags.includes(tag) ? "border-lagoon-700 bg-lagoon-700 text-white" : "border-line"}`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Add a tip (optional)</legend>
          <p className="text-xs text-muted">100% goes to {booking.workerName}. Pay it to them directly, in cash or by {region.payment.name}.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[0, ...TIP_STEPS].map((step) => (
              <button
                key={step}
                type="button"
                disabled={saving}
                aria-pressed={tip === step && !customTip}
                onClick={() => { setTip(step); setCustomTip(""); }}
                className={`rounded-xl border px-3 py-2 text-sm font-bold ${tip === step && !customTip ? "border-lagoon-700 bg-lagoon-50" : "border-line"}`}
              >
                {step === 0 ? "No tip" : money(step)}
              </button>
            ))}
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={customTip}
              disabled={saving}
              onChange={(e) => {
                setCustomTip(e.target.value);
                const n = Number(e.target.value);
                setTip(n > 0 ? Math.min(toStored(n), 100000) : 0);
              }}
              placeholder={`Other (${region.symbol})`}
              aria-label={`Custom tip in ${region.currency}`}
              className="field !w-28"
            />
          </div>
          {tip > 0 && <p className="mt-1 text-xs text-muted">Tip: {money(tip)}</p>}
        </fieldset>

        <label htmlFor="review-comment" className="mt-4 block text-sm font-semibold">
          Add a comment (optional)
        </label>
        <textarea
          id="review-comment"
          rows={3}
          maxLength={500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Was the worker on time? Was the work done well?"
          className="field mt-1.5"
          disabled={saving}
        />

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button onClick={submit} disabled={rating === 0 || saving} className="btn btn-gold btn-lg mt-5 w-full">
          {saving && <Spinner />} {saving ? "Sending…" : "Submit review"}
        </button>
        <button onClick={onClose} disabled={saving} className="btn btn-sm mt-3 w-full text-muted">
          Skip for now
        </button>
      </div>
    </div>
  );
}
