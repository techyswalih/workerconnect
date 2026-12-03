import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaFilePdf, FaTimes, FaUpload } from "react-icons/fa";

import { Spinner } from "../Loader";
import { MAX_DOCUMENTS, prepareDocument } from "../../utils/documents";

/**
 * Pick certificates or any other proof of skill (photo or PDF).
 * Controlled: the parent owns the list `docs` of { label, kind, dataUrl }.
 */
export default function DocumentPicker({ docs, onChange, max = MAX_DOCUMENTS, disabled }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const room = max - docs.length;

  const add = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    if (files.length > room) toast(`You can add up to ${max} documents.`);

    setBusy(true);
    const added = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      try {
        added.push(await prepareDocument(file));
      } catch (err) {
        console.error(err);
        toast.error(err.message?.startsWith('"') ? err.message : `"${file.name}" couldn't be read. Try another file.`);
      }
    }
    if (added.length) onChange([...docs, ...added]);
    setBusy(false);
  };

  return (
    <div>
      {docs.length > 0 && (
        <ul className="mb-3 grid gap-2 sm:grid-cols-2">
          {docs.map((d, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5">
              {d.kind === "image" ? (
                <img src={d.dataUrl} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#f7e4e8] text-xl text-bad">
                  <FaFilePdf aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{d.label}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(docs.filter((_, j) => j !== i))}
                aria-label={`Remove ${d.label}`}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-paper"
              >
                <FaTimes />
              </button>
            </li>
          ))}
        </ul>
      )}

      {room > 0 && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy || disabled}
          className="flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-plum-600/30 bg-plum-600/5 px-4 py-6 text-plum-800 transition-colors hover:border-plum-600"
        >
          {busy ? <Spinner className="text-2xl" /> : <FaUpload className="text-2xl" aria-hidden="true" />}
          <span className="font-bold">{busy ? "Preparing…" : docs.length ? "Add another document" : "Upload certificates or documents"}</span>
          <span className="text-xs text-muted">Photo or PDF · up to {max} files · PDFs under 600 KB</span>
        </button>
      )}

      <input
        ref={input}
        type="file"
        accept="image/*,application/pdf"
        multiple
        onChange={add}
        className="hidden"
      />
    </div>
  );
}

