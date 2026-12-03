import { useEffect, useState } from "react";

import { Stars } from "./Stars";
import { loadWorkerReviews } from "../services/reviewService";
import { useRegion } from "../context/RegionContext";
import { toMillis } from "../utils/time";

/** The latest reviews for one worker, shown to every customer. */
export default function ReviewList({ workerId, count }) {
  const { date } = useRegion();
  const [state, setState] = useState({ id: null, reviews: [], failed: false });

  useEffect(() => {
    if (!Number(count)) return;
    let alive = true;
    loadWorkerReviews(workerId)
      .then((reviews) => alive && setState({ id: workerId, reviews, failed: false }))
      .catch((err) => {
        console.error(err);
        if (alive) setState({ id: workerId, reviews: [], failed: true });
      });
    return () => {
      alive = false;
    };
  }, [workerId, count]);

  if (!Number(count)) {
    return <p className="mt-3 text-sm text-muted">No reviews yet. Be the first to book and rate.</p>;
  }
  if (state.id !== workerId) return <p className="mt-3 text-sm text-muted">Loading reviews…</p>;
  if (state.failed) return <p className="mt-3 text-sm text-muted">Reviews can't be shown right now.</p>;

  return (
    <ul className="mt-3 space-y-3">
      {state.reviews.slice(0, 5).map((r) => {
        const when = toMillis(r.createdAt);
        return (
          <li key={r.id} className="rounded-xl bg-lagoon-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Stars value={r.rating} size={13} />
                <b className="text-sm">{String(r.customerName || "Customer").split(" ")[0]}</b>
              </span>
              {when && (
                <span className="text-xs text-muted">
                  {date(when)}
                </span>
              )}
            </div>
            {r.comment && <p className="mt-1.5 text-sm text-ink">{r.comment}</p>}
          </li>
        );
      })}
    </ul>
  );
}
