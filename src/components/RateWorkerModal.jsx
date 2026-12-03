import { useState } from "react";
import toast from "react-hot-toast";
import { FaStar, FaTimes } from "react-icons/fa";

import Avatar from "./Avatar";
import { Spinner } from "./Loader";
import { submitReview } from "../services/reviewService";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Pops up for the customer once the worker marks a job as completed. */
export default function RateWorkerModal({ booking, workerPhoto, onClose, onDone }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const shown = hover || rating;

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await submitReview({ booking, rating, comment });
      toast.success("Thanks for your review!");
      onDone?.();
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "The database refused the review. Publish the latest firestore.rules in the Firebase Console."
          : "Couldn't save your review. Check your connection and try again."
      );
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/60 p-0 sm:place-items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Rate your worker"
        className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={booking.workerName} photo={workerPhoto} profession={booking.workerProfession} size={52} />
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold leading-tight text-lagoon-900">Job completed</h2>
              <p className="truncate text-sm text-muted">
                How was <b className="text-ink">{booking.workerName}</b>?
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Skip for now"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
          >
            <FaTimes />
          </button>
        </div>

        <div className="mt-6 text-center">
          <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rating out of 5 stars" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                onMouseEnter={() => setHover(n)}
                onClick={() => setRating(n)}
                disabled={saving}
                className="p-1 text-4xl transition-transform hover:scale-110"
              >
                <FaStar className={n <= shown ? "text-gold-500" : "text-line"} />
              </button>
            ))}
          </div>
          <p className="mt-1 h-5 text-sm font-bold text-lagoon-800">{LABELS[shown]}</p>
        </div>

        <label className="mt-4 block text-sm font-semibold" htmlFor="review-comment">
          Add a comment <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={3}
          disabled={saving}
          placeholder="Tell other customers about the work, timing and behaviour."
          className="field mt-1.5 w-full resize-none"
        />

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button onClick={submit} disabled={rating === 0 || saving} className="btn btn-ok btn-lg mt-5 w-full">
          {saving && <Spinner />} {saving ? "Saving…" : "Submit review"}
        </button>
        <button onClick={onClose} disabled={saving} className="btn btn-sm btn-soft mt-2 w-full">
          Maybe later
        </button>
      </div>
    </div>
  );
}
