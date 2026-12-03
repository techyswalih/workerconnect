import { useState } from "react";
import toast from "react-hot-toast";

import { Spinner } from "./Loader";
import { approveVerification, loadVerificationFiles, rejectVerification } from "../services/verificationService";
import { idLabel } from "../utils/idDocs";
import { useRegion } from "../context/RegionContext";
import { toMillis } from "../utils/time";

const when = (ts, dateTime) => {
  const ms = toMillis(ts);
  return ms ? dateTime(ms) : "–";
};

const BADGE = {
  pending: "bg-[#f6e8c4] text-[#8a6416]",
  approved: "bg-[#dcf2e8] text-[#17825c]",
  rejected: "bg-[#f7e4e8] text-bad",
};

function Review({ v, worker, adminUid, onOpenPhoto }) {
  const { dateTime } = useRegion();
  const [files, setFiles] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const open = async () => {
    setLoading(true);
    try {
      setFiles(await loadVerificationFiles(v.uid));
    } catch (err) {
      console.error(err);
      toast.error("Couldn't load the photos. Publish the latest firestore.rules.");
    } finally {
      setLoading(false);
    }
  };

  const approve = async () => {
    if (!worker) return toast.error("This worker's profile wasn't found.");
    setBusy(true);
    try {
      await approveVerification(adminUid, v.uid, worker.id);
      toast.success(`${v.workerName || "Worker"} is now verified.`);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't approve. Check the rules are published.");
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    if (reason.trim().length < 3) return toast.error("Say briefly why, so the worker can fix it.");
    setBusy(true);
    try {
      await rejectVerification(adminUid, v.uid, reason);
      toast.success("Sent back to the worker.");
      setRejecting(false);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't reject. Check the rules are published.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">{v.workerName || worker?.name || "Worker"}</p>
          <p className="text-sm text-muted">
            {worker?.profession ? `${worker.profession} · ` : ""}
            {worker?.phone || ""}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${BADGE[v.status] || BADGE.pending}`}>
          {v.status === "pending" ? "To review" : v.status === "approved" ? "Approved" : "Rejected"}
        </span>
      </div>

      <p className="mt-2 text-sm text-muted">
        {idLabel(v.docType)} · sent {when(v.submittedAt, dateTime)}
      </p>
      {v.status === "rejected" && v.reason && <p className="mt-1 text-sm text-bad">Reason given: {v.reason}</p>}

      {!files ? (
        <button onClick={open} disabled={loading} className="btn btn-sm btn-soft mt-3">
          {loading && <Spinner />} View documents
        </button>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["front", "ID front"],
            ["back", "ID back"],
            ["selfie", "Selfie"],
          ].map(([key, label]) =>
            files[key] ? (
              <button
                key={key}
                type="button"
                onClick={() => onOpenPhoto(files[key])}
                aria-label={`Open ${label} full size`}
                className="overflow-hidden rounded-xl bg-lagoon-50"
              >
                <img src={files[key]} alt={label} className="aspect-[4/3] w-full object-cover" />
                <span className="block py-1 text-xs font-bold text-muted">{label}</span>
              </button>
            ) : (
              <div key={key} className="grid aspect-[4/3] place-items-center rounded-xl bg-paper text-xs text-muted">
                No {label.toLowerCase()}
              </div>
            )
          )}
        </div>
      )}

      {v.status === "pending" && (
        <div className="mt-4 space-y-3">
          {rejecting ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why? e.g. photo is blurry"
                aria-label="Reason for rejecting"
                maxLength={300}
                className="field"
              />
              <button onClick={reject} disabled={busy} className="btn btn-danger">
                {busy && <Spinner />} Send back
              </button>
              <button onClick={() => setRejecting(false)} disabled={busy} className="btn btn-outline">
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button onClick={approve} disabled={busy || !files} className="btn btn-ok btn-sm">
                {busy && <Spinner />} Approve
              </button>
              <button onClick={() => setRejecting(true)} disabled={busy} className="btn btn-danger btn-sm">
                Reject
              </button>
              {!files && <p className="self-center text-xs text-muted">View the documents before approving.</p>}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/** Owner's queue of ID checks. A worker is only marked verified when you press Approve. */
export default function AdminVerifications({ verifications, loading, error, workers, adminUid, search, onOpenPhoto }) {
  const q = search.trim().toLowerCase();
  const list = verifications
    .filter((v) => !q || [v.workerName, v.docType].some((x) => String(x || "").toLowerCase().includes(q)))
    .sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0));
  const pending = verifications.filter((v) => v.status === "pending").length;

  if (loading) return <p className="flex items-center gap-2 font-semibold text-lagoon-700"><Spinner /> Loading…</p>;

  return (
    <section className="space-y-3">
      {error && <p role="alert" className="rounded-2xl bg-[#f7e4e8] p-4 text-sm font-semibold text-bad">{error}</p>}
      <p className="text-sm text-muted">
        <b className="text-ink">{pending}</b> waiting for your review. Check that the name and photo match the selfie
        before you approve.
      </p>
      {list.length === 0 && <p className="surface p-6 text-center text-muted">No ID uploads yet.</p>}
      {list.map((v) => (
        <Review
          key={v.id}
          v={v}
          worker={workers.find((w) => w.uid === v.uid)}
          adminUid={adminUid}
          onOpenPhoto={onOpenPhoto}
        />
      ))}
    </section>
  );
}
