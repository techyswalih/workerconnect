import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaCamera, FaTimes } from "react-icons/fa";

import { Spinner } from "./Loader";
import { completeBookingWithPhotos } from "../services/bookingService";
import { compressImage } from "../utils/image";
import { useRegion } from "../context/RegionContext";
import { calculatePlatformCommission } from "../utils/fees";
import { CODE_LENGTH, cleanCode, isCode } from "../utils/codes";

const MAX_PHOTOS = 4;

/** Worker adds proof photos, then the job is completed. */
export default function CompleteJobModal({ booking, onClose, onDone }) {
  const { money, money: rupees } = useRegion();
  const agreedServiceAmount = Number(booking.agreedAmount ?? booking.offeredAmount ?? 0);
  const commissionAmount = calculatePlatformCommission(agreedServiceAmount);
  const [photos, setPhotos] = useState([]);
  const [endCode, setEndCode] = useState("");
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const input = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  const addFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const room = MAX_PHOTOS - photos.length;
    if (files.length > room) toast(`You can add up to ${MAX_PHOTOS} photos.`);

    setProcessing(true);
    setError("");
    try {
      const added = [];
      for (const file of files.slice(0, room)) added.push(await compressImage(file));
      setPhotos((p) => [...p, ...added]);
    } catch (err) {
      console.error(err);
      setError("One of the photos couldn't be read. Try a different photo.");
    } finally {
      setProcessing(false);
    }
  };

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await completeBookingWithPhotos(booking, photos, endCode);
      onDone();
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "Firebase blocked this update. Make sure the latest firestore.rules are deployed, and confirm the customer gave you the END code for this booking."
          : "The upload failed. Check your connection and try again."
      );
      setSaving(false);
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
        aria-label="Complete job"
        className="sheet-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-lagoon-900">Complete this job</h2>
            <p className="mt-1 text-sm text-muted">
              Job for <b className="text-ink">{booking.customerName || "customer"}</b>. Add 1 to {MAX_PHOTOS} photos
              of the finished work. The WorkerConnect team can see them. WorkerConnect charges a 5% commission on the agreed job price.
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
          >
            <FaTimes />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Agreed customer payment</p>
          <p className="font-display text-2xl font-extrabold text-emerald-900">{money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
          <p className="mt-1 text-xs text-emerald-900">This is the amount the customer agreed to pay you.</p>
          <div className="mt-3 border-t border-emerald-200 pt-3">
            <div className="flex justify-between text-sm text-emerald-900"><span>WorkerConnect commission (5%)</span><b>{money(commissionAmount)}</b></div>
            <div className="mt-1 flex justify-between text-sm font-bold text-emerald-950"><span>Your amount after commission</span><span>{money(Math.max(0, agreedServiceAmount - commissionAmount))}</span></div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {photos.map((src, i) => (
            <div key={i} className="relative overflow-hidden rounded-2xl bg-lagoon-50">
              <img src={src} alt={`Job photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                disabled={saving}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/70 text-white"
              >
                <FaTimes />
              </button>
            </div>
          ))}

          {photos.length < MAX_PHOTOS && (
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={processing || saving}
              className="grid aspect-[4/3] place-items-center rounded-2xl border-2 border-dashed border-lagoon-200 bg-lagoon-50 text-lagoon-700 hover:border-lagoon-500"
            >
              <span className="flex flex-col items-center gap-2 text-sm font-bold">
                {processing ? <Spinner className="text-2xl" /> : <FaCamera className="text-2xl" aria-hidden="true" />}
                {processing ? "Preparing…" : "Add photos"}
              </span>
            </button>
          )}
        </div>

        <input ref={input} type="file" accept="image/*" multiple onChange={addFiles} className="hidden" />

        <div className="mt-5 rounded-2xl bg-lagoon-50 p-3">
          <label htmlFor="end-code" className="text-sm font-bold">
            End code from the customer
          </label>
          <p className="text-xs text-muted">
            Ask the customer for the {CODE_LENGTH}-digit end code shown in their app. This confirms they agree the work is finished.
          </p>
          <input
            id="end-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            value={endCode}
            onChange={(e) => setEndCode(cleanCode(e.target.value))}
            placeholder="••••••"
            disabled={saving}
            className="field mt-2 text-center font-display text-xl tracking-[0.3em]"
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button
          onClick={submit}
          disabled={photos.length === 0 || !isCode(endCode) || processing || saving}
          className="btn btn-ok btn-lg mt-5 w-full"
        >
          {saving && <Spinner />} {saving ? "Uploading…" : "Submit photos and complete job"}
        </button>
        {photos.length === 0 && <p className="mt-2 text-center text-xs text-muted">Add at least one photo to finish the job.</p>}
      </div>
    </div>
  );
}
