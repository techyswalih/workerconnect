import { FaStar } from "react-icons/fa";

const FIVE = [0, 1, 2, 3, 4];

/** Read-only stars with partial fill (4.3 shows 4 full stars and a bit of the fifth). */
export function Stars({ value = 0, size = 16, className = "" }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));

  return (
    <span
      role="img"
      aria-label={`${v.toFixed(1)} out of 5 stars`}
      className={`relative inline-block leading-none ${className}`}
      style={{ fontSize: size }}
    >
      <span className="flex w-max gap-0.5 text-[#d4af37]">
        {FIVE.map((i) => (
          <FaStar key={i} />
        ))}
      </span>
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(v / 5) * 100}%` }}>
        <span className="flex w-max gap-0.5 text-gold-500">
          {FIVE.map((i) => (
            <FaStar key={i} />
          ))}
        </span>
      </span>
    </span>
  );
}

/** "★★★★☆ 4.3 (12)", or a "New" pill when nobody has reviewed yet. */
export function RatingBadge({ sum, count, size = 15 }) {
  const n = Number(count) || 0;

  if (n === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-lagoon-50 px-2 py-0.5 text-xs font-bold text-lagoon-700">
        New, no reviews yet
      </span>
    );
  }

  const average = (Number(sum) || 0) / n;

  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Stars value={average} size={size} />
      <b className="text-ink">{average.toFixed(1)}</b>
      <span className="text-muted">
        ({n} {n === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}
