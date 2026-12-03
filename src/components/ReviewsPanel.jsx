import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FaQuoteLeft, FaTimes } from "react-icons/fa";

import Avatar from "./Avatar";
import Stars from "./StarRating";
import VerifiedBadge from "./VerifiedBadge";
import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { toMillis } from "../utils/time";

const SORTS = [
  ["newest", "Newest"],
  ["high", "Highest"],
  ["low", "Lowest"],
];

const when = (ts, fmtDate) => {
  const ms = toMillis(ts);
  return ms ? fmtDate(ms) : "";
};

/** Every review of one worker, with the star breakdown. Opened before booking. */
export default function ReviewsPanel({ worker, stat, onClose, onBook, busy, locked }) {
  const { date } = useRegion();
  const [sort, setSort] = useState("newest");
  const [ready, setReady] = useState(false); // lets the bars grow in

  const all = useMemo(() => stat?.reviews || [], [stat]);
  const total = all.length;

  const reviews = useMemo(() => {
    const list = [...all];
    if (sort === "high") list.sort((a, b) => b.rating - a.rating);
    if (sort === "low") list.sort((a, b) => a.rating - b.rating);
    return list;
  }, [all, sort]);

  const breakdown = [5, 4, 3, 2, 1].map((n) => ({ n, count: all.filter((r) => r.rating === n).length }));

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // the page behind shouldn't scroll
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[65] grid place-items-end bg-ink/60 sm:place-items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Reviews for ${worker.name}`}
        className="sheet-in flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-float sm:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-line p-5">
          <Avatar name={worker.name} photo={worker.photo} profession={worker.profession} size={52} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-extrabold leading-tight text-lagoon-900">{worker.name}</h2>
            <p className="text-sm text-muted">{worker.profession}</p>
            {worker.verified === true && <VerifiedBadge />}
          </div>
          <button
            onClick={onClose}
            aria-label="Close reviews"
            className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
          >
            <FaTimes />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          {total === 0 ? (
            <p className="py-8 text-center text-muted">
              <b className="block text-ink">No reviews yet</b>
              Reviews appear here after customers finish a job with this worker.
            </p>
          ) : (
            <>
              <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
                <div className="text-center sm:text-left">
                  <p className="font-display text-6xl font-extrabold leading-none text-lagoon-900">
                    {stat.avg.toFixed(1)}
                  </p>
                  <div className="mt-2 flex justify-center sm:justify-start">
                    <Stars value={stat.avg} size={22} />
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {total} {total === 1 ? "review" : "reviews"}
                  </p>
                </div>

                <ul className="space-y-1.5" aria-label="Rating breakdown">
                  {breakdown.map(({ n, count }) => (
                    <li key={n} className="flex items-center gap-2 text-sm">
                      <span className="w-6 shrink-0 font-bold">{n}★</span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className="bar-fill block h-full rounded-full bg-gold-500"
                          style={{ width: ready ? `${(count / total) * 100}%` : "0%" }}
                        />
                      </span>
                      <span className="w-6 shrink-0 text-right text-muted">{count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold">What customers say</h3>
                <div className="flex gap-1 rounded-xl bg-paper p-1" role="group" aria-label="Sort reviews">
                  {SORTS.map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => setSort(value)}
                      aria-pressed={sort === value}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        sort === value ? "bg-white text-lagoon-900 shadow-lift" : "text-muted hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="mt-3 space-y-3">
                {reviews.map((r, i) => (
                  <li
                    key={`${sort}-${r.id}`}
                    className="stagger-in rounded-2xl bg-paper p-4"
                    style={{ "--i": Math.min(i, 8) }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold">{r.customerName || "Customer"}</p>
                      <p className="text-xs text-muted">{when(r.createdAt, date)}</p>
                    </div>
                    <div className="mt-1">
                      <Stars value={r.rating} size={15} />
                    </div>
                    {r.comment ? (
                      <p className="mt-2 flex gap-2 text-[0.93rem]">
                        <FaQuoteLeft aria-hidden="true" className="mt-1 shrink-0 text-lagoon-200" />
                        <span className="min-w-0 break-words">{r.comment}</span>
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-muted">Rated without a comment.</p>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {onBook && (
          <div className="border-t border-line p-4">
            <button onClick={() => onBook(worker)} disabled={busy || locked} className="btn btn-primary btn-lg w-full">
              {busy && <Spinner />} {busy ? "Sending…" : `Book ${worker.name}`}
            </button>
            {locked && <p className="mt-2 text-center text-xs text-muted">Finish or cancel your current request first.</p>}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
