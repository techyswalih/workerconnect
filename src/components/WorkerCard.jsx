import { FaHeart, FaMapMarkerAlt, FaRegHeart } from "react-icons/fa";

import Avatar from "./Avatar";
import { RatingSummary } from "./StarRating";
import VerifiedBadge from "./VerifiedBadge";
import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { etaMinutes, formatEta } from "../utils/distance";
import { getTrade } from "../utils/professions";

function WorkerCard({ worker, distanceKm, stat, selected, onSelect, onShowReviews, onBook, busy, locked, favorite = false, onToggleFavorite }) {
  const { money, distance: formatDistance } = useRegion();
  const trade = getTrade(worker.profession);
  const TradeIcon = trade.icon;

  return (
    <article
      className={`surface card3d p-4 ${
        selected ? "border-plum-600 shadow-lift ring-2 ring-plum-600/30" : "hover:shadow-lift"
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(worker)}
        className="flex w-full items-start gap-3 text-left"
        aria-label={`Show ${worker.name} on the map`}
      >
        <Avatar name={worker.name} photo={worker.photo} profession={worker.profession} size={52} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-lg font-bold leading-tight">{worker.name}</h3>
            <p className="shrink-0 text-right font-display text-lg font-extrabold leading-tight text-lagoon-800">
              {money(worker.charge)}/day
              <span className="text-xs font-medium text-muted"> daily rate</span>
            </p>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <TradeIcon style={{ color: trade.color }} aria-hidden="true" />
            {worker.profession}
            {worker.experience ? ` · ${worker.experience} yrs experience` : ""}
          </p>

        </div>
      </button>

      <div className="mt-2 pl-[64px]">
        {worker.verified === true && (
          <p className="mb-1">
            <VerifiedBadge />
          </p>
        )}
        {stat?.count ? (
          <button
            type="button"
            onClick={() => onShowReviews?.(worker)}
            aria-label={`Read all ${stat.count} reviews for ${worker.name}`}
            className="-ml-1.5 inline-flex flex-wrap items-center gap-x-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-lagoon-50"
          >
            <RatingSummary stat={stat} />
            <span className="text-xs font-bold text-lagoon-700 underline">Read reviews</span>
          </button>
        ) : (
          <RatingSummary stat={stat} />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
        <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
          <FaMapMarkerAlt className="shrink-0" aria-hidden="true" />
          {distanceKm != null ? (
            <span className="truncate">
              <b className="text-ink">{formatDistance(distanceKm)}</b> away now · about{" "}
              {formatEta(etaMinutes(distanceKm))}
            </span>
          ) : (
            <span className="truncate">{worker.location || "Distance unknown"}</span>
          )}
        </p>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(worker)}
            aria-pressed={favorite}
            aria-label={favorite ? `Remove ${worker.name} from favourites` : `Save ${worker.name} to favourites`}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-base transition-colors hover:border-lagoon-500 ${favorite ? "text-bad" : "text-muted"}`}
          >
            {favorite ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => onBook?.(worker)}
          disabled={busy || locked}
          title={locked ? "Finish or cancel your current request first" : undefined}
          className="btn btn-sm btn-primary shrink-0"
        >
          {busy && <Spinner />}
          {busy ? "Sending…" : "Book"}
        </button>
      </div>
    </article>
  );
}

export default WorkerCard;
