import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaCamera, FaTrash } from "react-icons/fa";

import Avatar from "./Avatar";
import { Spinner } from "./Loader";
import { compressImage } from "../utils/image";

/** Face photo chooser: centre-cropped to a small square so it stays light in the database. */
export default function ProfilePhotoPicker({ name, profession, value, onChange, disabled = false }) {
  const input = useRef(null);
  const [processing, setProcessing] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setProcessing(true);
    try {
      onChange(await compressImage(file, { square: true, maxSide: 320, maxChars: 70_000 }));
    } catch (err) {
      console.error(err);
      toast.error("That photo couldn't be read. Try a different one.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar name={name || ""} photo={value} profession={profession} size={84} />

      <div className="min-w-0">
        <p className="text-sm font-semibold">Profile photo</p>
        <p className="mb-2 text-xs text-muted">A clear photo of your face. Customers see it when they look for workers.</p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={disabled || processing}
            className="btn btn-sm btn-soft"
          >
            {processing ? <Spinner /> : <FaCamera aria-hidden="true" />}
            {processing ? "Preparing…" : value ? "Change photo" : "Add photo"}
          </button>

          {value && !processing && (
            <button type="button" onClick={() => onChange(null)} disabled={disabled} className="btn btn-sm btn-outline">
              <FaTrash aria-hidden="true" /> Remove
            </button>
          )}
        </div>
      </div>

      <input ref={input} type="file" accept="image/*" capture="user" onChange={pick} className="hidden" />
    </div>
  );
}
