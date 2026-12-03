import { FaTimes } from "react-icons/fa";

import Avatar from "./Avatar";
import { RatingSummary } from "./StarRating";
import VerifiedBadge from "./VerifiedBadge";
import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { etaMinutes, formatEta } from "../utils/distance";

/** Detail sheet that slides over the bottom of the map when a pin is tapped. */
function WorkerPopup({ worker, distanceKm, etaMin = null, stat, onClose, onShowReviews, onBook, busy, locked }) {
  const { money, distance: formatDistance } = useRegion();
  if (!worker) return null;

  return (
    <div
      className="sheet-in absolute inset-x-3 bottom-3 z-10 mx-auto max-w-md rounded-2xl border border-line bg-white p-4 shadow-float"
      role="dialog"
      aria-label={`${worker.name}, ${worker.profession}`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
      >
        <FaTimes />
      </button>

      <div className="flex items-center gap-3 pr-8">
        <Avatar name={worker.name} photo={worker.photo} profession={worker.profession} size={56} />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold leading-tight">{worker.name}</h2>
          {worker.verified === true && <VerifiedBadge />}
          <p className="text-sm text-muted">
            {worker.profession}
            {worker.experience ? ` · ${worker.experience} yrs experience` : ""}
          </p>
        </div>
      </div>

      <div className="mt-3">
        {stat?.count ? (
          <button
            type="button"
            onClick={() => onShowReviews?.(worker)}
            className="-ml-1.5 inline-flex flex-wrap items-center gap-x-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-lagoon-50"
          >
            <RatingSummary stat={stat} size={16} />
            <span className="text-xs font-bold text-lagoon-700 underline">See all reviews</span>
          </button>
        ) : (
          <RatingSummary stat={stat} size={16} />
        )}
      </div>

      {worker.about && <p className="mt-2 line-clamp-2 text-sm text-muted">{worker.about}</p>}

      {stat?.reviews?.some((r) => r.comment) && (
        <ul className="mt-3 max-h-28 space-y-2 overflow-y-auto" aria-label="Recent reviews">
          {stat.reviews
            .filter((r) => r.comment)
            .slice(0, 3)
            .map((r) => (
              <li key={r.id} className="rounded-xl bg-paper p-2.5 text-sm">
                <p className="line-clamp-2">“{r.comment}”</p>
                <p className="mt-0.5 text-xs text-muted">
                  {r.customerName || "Customer"} · {r.rating}★
                </p>
              </li>
            ))}
        </ul>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-plum-800/70 p-3">
          <dt className="text-muted">Daily rate</dt>
          <dd className="font-display text-lg font-extrabold text-lagoon-800">{money(worker.charge)}/day</dd>
        </div>
        <div className="rounded-xl bg-plum-800/70 p-3">
          <dt className="text-muted">{distanceKm != null ? "Distance now" : "Area"}</dt>
          <dd className="font-display text-lg font-extrabold text-lagoon-800">
            {distanceKm != null ? (
              <>
                {formatDistance(distanceKm)}
                <span className="text-xs font-medium text-muted"> · ~{formatEta(etaMin ?? etaMinutes(distanceKm))}</span>
              </>
            ) : (
              <span className="line-clamp-1 text-sm font-semibold">{worker.location || "–"}</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => onBook?.(worker)}
          disabled={busy || locked}
          title={locked ? "Finish or cancel your current request first" : undefined}
          className="btn btn-primary flex-[2]"
        >
          {busy && <Spinner />}
          {busy ? "Sending…" : "Book this worker"}
        </button>
      </div>
    </div>
  );
}

export default WorkerPopup;
