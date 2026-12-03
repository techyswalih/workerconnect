import { useEffect, useState } from "react";
import { FaPhoneAlt } from "react-icons/fa";

import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { listenAllCalls, loadRecordingUrl } from "../services/callService";
import { toMillis } from "../utils/time";

const STATUS = { requested: "Requested", ringing: "Ringing", "in-progress": "Connected", completed: "Completed", busy: "Busy", "no-answer": "No answer", failed: "Failed", canceled: "Cancelled" };
const mmss = (s = 0) => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;

/** Owner's view of every in-app call, with the recording to listen to (kept for training and quality). */
export default function AdminCalls({ search = "" }) {
  const { dateTime } = useRegion();
  const [calls, setCalls] = useState(null);
  const [error, setError] = useState("");
  const [audio, setAudio] = useState({}); // callId -> { loading, url, empty, error }

  useEffect(() => listenAllCalls(setCalls, () => setError("Couldn't load calls. Publish the latest firestore.rules.")), []);

  const play = async (id) => {
    setAudio((a) => ({ ...a, [id]: { loading: true } }));
    try {
      const url = await loadRecordingUrl(id);
      setAudio((a) => ({ ...a, [id]: url ? { url } : { empty: true } }));
    } catch (e) {
      console.error(e);
      setAudio((a) => ({ ...a, [id]: { error: true } }));
    }
  };

  if (error) return <p className="rounded-2xl bg-white p-6 text-bad ring-1 ring-line">{error}</p>;
  if (!calls) return <p className="flex items-center gap-2 p-6 text-muted"><Spinner /> Loading calls…</p>;

  const q = search.trim().toLowerCase();
  const rows = calls.filter((c) => !q || [c.callerName, c.calleeName, c.status, c.bookingId].some((v) => String(v || "").toLowerCase().includes(q)));
  if (rows.length === 0) return <p className="rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-line">No calls yet.</p>;

  return (
    <ul className="space-y-3">
      {rows.map((c) => {
        const a = audio[c.id] || {};
        const ms = toMillis(c.createdAt);
        return (
          <li key={c.id} className="rounded-2xl bg-white p-4 ring-1 ring-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-bold">
                <FaPhoneAlt aria-hidden="true" className="text-xs text-muted" />
                {c.callerName || "Caller"} <span className="font-normal text-muted">({c.callerRole})</span> → {c.calleeName || "Callee"}
              </p>
              <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold">{STATUS[c.status] || c.status}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {ms ? dateTime(ms) : "–"} · {c.durationSec ? mmss(c.durationSec) : "no talk time"} · booking {String(c.bookingId || "").slice(0, 8)}
            </p>
            {c.hasRecording && (
              <div className="mt-3">
                {a.url ? (
                  <audio controls src={a.url} className="w-full" />
                ) : (
                  <button type="button" onClick={() => play(c.id)} disabled={a.loading} className="btn btn-sm btn-outline">
                    {a.loading && <Spinner />} Play recording
                  </button>
                )}
                {a.empty && <p className="mt-2 text-xs text-muted">The recording pieces weren't found.</p>}
                {a.error && <p className="mt-2 text-xs text-bad">Couldn't load the recording.</p>}
              </div>
            )}
            {!c.hasRecording && c.status === "completed" && <p className="mt-2 text-xs text-muted">No recording yet. It can take a minute after the call ends.</p>}
            {c.error && <p className="mt-2 text-xs text-bad">{c.error}</p>}
          </li>
        );
      })}
    </ul>
  );
}
