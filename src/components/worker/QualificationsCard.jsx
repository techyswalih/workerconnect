import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaCertificate, FaExternalLinkAlt, FaFilePdf, FaTrash } from "react-icons/fa";

import DocumentPicker from "./DocumentPicker";
import { Spinner } from "../Loader";
import {
  deleteWorkerDocument,
  listenWorkerDocuments,
  saveWorkerDocuments,
  setWorkerDocumentCount,
} from "../../services/documentService";
import { MAX_DOCUMENTS, openDocument } from "../../utils/documents";

/** The worker's certificates: view, add more, remove. Private to the worker and the owner. */
export default function QualificationsCard({ uid, workerId, qualification }) {
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState(false);
  const [adding, setAdding] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!uid) return;
    return listenWorkerDocuments(
      uid,
      (list) => {
        setDocs(list);
        setError(false);
      },
      () => setError(true)
    );
  }, [uid]);

  const count = docs?.length ?? 0;

  const sync = (n) => workerId && setWorkerDocumentCount(workerId, n).catch(() => {});

  const save = async () => {
    setSaving(true);
    try {
      await saveWorkerDocuments(uid, adding);
      sync(count + adding.length);
      setAdding([]);
      toast.success("Documents saved.");
    } catch (err) {
      console.error(err);
      toast.error(
        err.code === "permission-denied"
          ? "The database refused this. Publish the latest firestore.rules."
          : "Couldn't save your documents. Try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (d) => {
    try {
      await deleteWorkerDocument(d.id);
      sync(Math.max(0, count - 1));
    } catch (err) {
      console.error(err);
      toast.error("Couldn't remove that document.");
    }
  };

  return (
    <section className="surface p-4 sm:p-5" aria-label="Qualifications">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-plum-600/10 text-plum-700">
          <FaCertificate aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-tight">Qualifications</h2>
          <p className="truncate text-sm text-muted">{qualification || "Certificates and documents"}</p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm font-semibold text-bad">Couldn't load your documents.</p>}
      {!docs && !error && <div className="skeleton mt-3 h-12 rounded-xl" aria-hidden="true" />}

      {docs?.length > 0 && (
        <ul className="mt-4 space-y-2">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 rounded-xl border border-line p-2">
              {d.kind === "image" ? (
                <img src={d.dataUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f7e4e8] text-bad">
                  <FaFilePdf aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{d.label}</span>
              <button
                onClick={() => openDocument(d.dataUrl)}
                aria-label={`Open ${d.label}`}
                className="grid h-9 w-9 place-items-center rounded-lg text-plum-700 hover:bg-plum-600/10"
              >
                <FaExternalLinkAlt className="text-sm" />
              </button>
              <button
                onClick={() => remove(d)}
                aria-label={`Delete ${d.label}`}
                className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-[#f7e4e8] hover:text-bad"
              >
                <FaTrash className="text-sm" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {docs && docs.length === 0 && adding.length === 0 && (
        <p className="mt-3 text-sm text-muted">
          No documents yet. Workers who show their training get more trust from customers.
        </p>
      )}

      {docs && (
        <div className="mt-4">
          <DocumentPicker docs={adding} onChange={setAdding} max={Math.max(0, MAX_DOCUMENTS - count)} disabled={saving} />
          {adding.length > 0 && (
            <button onClick={save} disabled={saving} className="btn btn-plum btn-sm mt-3 w-full">
              {saving && <Spinner />} Save {adding.length} {adding.length === 1 ? "document" : "documents"}
            </button>
          )}
          {count >= MAX_DOCUMENTS && <p className="text-xs text-muted">You've reached {MAX_DOCUMENTS} documents. Delete one to add another.</p>}
        </div>
      )}
    </section>
  );
}
