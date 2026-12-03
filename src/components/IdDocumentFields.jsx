import { useId, useState } from "react";
import { FaCamera, FaIdCard, FaTimes } from "react-icons/fa";

import { Spinner } from "./Loader";
import { compressImage } from "../utils/image";
import { useRegion } from "../context/RegionContext";
import { idTypesFor } from "../utils/idDocs";

function Slot({ label, hint, value, onPick, onClear, disabled, busy, capture }) {
  const id = useId();

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>

      {value ? (
        <div className="relative overflow-hidden rounded-2xl bg-lagoon-50">
          <img src={value} alt={`${label}, preview`} className="aspect-[4/3] w-full object-cover" />
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label={`Remove ${label}`}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/70 text-white"
          >
            <FaTimes />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="grid aspect-[4/3] cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-lagoon-200 bg-lagoon-50 text-lagoon-700 focus-within:border-lagoon-500 focus-within:ring-4 focus-within:ring-lagoon-500/20 hover:border-lagoon-500"
        >
          <span className="flex flex-col items-center gap-2 text-sm font-bold">
            {busy ? <Spinner className="text-2xl" /> : <FaCamera className="text-2xl" aria-hidden="true" />}
            {busy ? "Preparing…" : "Add photo"}
          </span>
          <input
            id={id}
            type="file"
            accept="image/*"
            capture={capture}
            onChange={onPick}
            disabled={disabled || busy}
            className="sr-only"
          />
        </label>
      )}

      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/**
 * Controlled fields for ID verification. `value` is { docType, front, back, selfie } and
 * `onChange` is a React state setter (it receives an updater function).
 */
export default function IdDocumentFields({ value, onChange, disabled = false }) {
  const { country } = useRegion();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const typeId = useId();

  const pick = (key) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(key);
    setError("");
    try {
      const dataUrl = await compressImage(file);
      onChange((d) => ({ ...d, [key]: dataUrl }));
    } catch (err) {
      console.error(err);
      setError("That photo couldn't be read. Try a different one.");
    } finally {
      setBusy("");
    }
  };

  const clear = (key) => () => onChange((d) => ({ ...d, [key]: "" }));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={typeId} className="mb-1.5 block text-sm font-semibold">
          Which ID will you upload?
        </label>
        <div className="relative">
          <FaIdCard aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
          <select
            id={typeId}
            className="field pl-10"
            value={value.docType}
            onChange={(e) => onChange((d) => ({ ...d, docType: e.target.value }))}
            disabled={disabled}
            required
          >
            <option value="" disabled>
              Choose a document
            </option>
            {idTypesFor(country).map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {value.docType === "aadhaar_masked" && (
          <p className="mt-2 rounded-xl bg-gold-300/30 p-3 text-xs text-ink">
            Please <b>hide the first 8 digits</b> of your Aadhaar number before taking the photo (cover them, or download a
            "masked Aadhaar" from the official UIDAI site). Never upload a full Aadhaar number.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Slot
          label="ID, front (required)"
          hint="The side with your photo and name."
          value={value.front}
          onPick={pick("front")}
          onClear={clear("front")}
          disabled={disabled}
          busy={busy === "front"}
        />
        <Slot
          label="ID, back (optional)"
          hint="If the back has details."
          value={value.back}
          onPick={pick("back")}
          onClear={clear("back")}
          disabled={disabled}
          busy={busy === "back"}
        />
        <Slot
          label="Selfie (required)"
          hint="Your face, clearly visible."
          value={value.selfie}
          onPick={pick("selfie")}
          onClear={clear("selfie")}
          disabled={disabled}
          busy={busy === "selfie"}
          capture="user"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          {error}
        </p>
      )}

      <p className="text-xs text-muted">
        Only the WorkerConnect owner can see these photos. They are used only to check who you are.
      </p>
    </div>
  );
}
