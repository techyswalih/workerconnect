import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";
import { toMillis } from "../utils/time";

/**
 * Live star ratings for every worker, keyed by the worker's Auth uid:
 *   { [workerUid]: { avg, count, reviews: [newest first] } }
 * Reviews are public, so this also works for visitors who aren't logged in.
 */
export function useRatings() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(
      collection(db, "reviews"),
      (snap) => {
        setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Reviews listener failed:", error);
        setLoading(false);
      }
    );
  }, []);

  const stats = useMemo(() => {
    const byWorker = {};

    reviews.forEach((r) => {
      const entry = (byWorker[r.workerUid] ||= { total: 0, count: 0, reviews: [] });
      entry.total += Number(r.rating) || 0;
      entry.count += 1;
      entry.reviews.push(r);
    });

    Object.values(byWorker).forEach((e) => {
      e.avg = e.total / e.count;
      e.reviews.sort((a, b) => toMillis(b.createdAt, Infinity) - toMillis(a.createdAt, Infinity));
    });

    return byWorker;
  }, [reviews]);

  return { stats, loading };
}
