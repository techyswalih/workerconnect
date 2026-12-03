import { FaStar } from "react-icons/fa";

const FIVE = [0, 1, 2, 3, 4];

/** Read-only stars, filled to a fraction (4.6 shows 4 and a bit). */
export default function Stars({ value = 0, size = 16 }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;

  return (
    <span
      className="relative inline-flex"
      role="img"
      aria-label={`${Number(value).toFixed(1)} out of 5 stars`}
      style={{ fontSize: size }}
    >
      <span className="flex text-line">
        {FIVE.map((i) => (
          <FaStar key={i} className="shrink-0" />
        ))}
      </span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-gold-500" style={{ width: `${pct}%` }}>
        {FIVE.map((i) => (
          <FaStar key={i} className="shrink-0" />
        ))}
      </span>
    </span>
  );
}

/** "4.6 ★★★★☆ (12 reviews)" or "New · no reviews yet". */
export function RatingSummary({ stat, size = 14 }) {
  if (!stat || stat.count === 0) {
    return <span className="text-xs font-semibold text-muted">New · no reviews yet</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <b className="font-display text-base text-ink">{stat.avg.toFixed(1)}</b>
      <Stars value={stat.avg} size={size} />
      <span className="text-muted">
        ({stat.count} {stat.count === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}
