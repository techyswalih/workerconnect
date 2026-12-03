import { FaCar, FaHome } from "react-icons/fa";
import { useRegion } from "../context/RegionContext";

const TILT = 52; // how far the floor leans back, in degrees
const SIZE = 280; // floor size in px
const VIEW = 240; // svg units across
const PX = SIZE / VIEW;
const RADIUS = 100; // outer ring, in svg units

/**
 * A 3D "floor" showing the worker driving toward the customer.
 * Drawn without Google Maps, so live tracking keeps working even when
 * the map itself can't load.
 */
export default function LiveRadar({ worker, customer, name }) {
  const { distance: formatDistance } = useRegion();
  const metresPerLat = 110540;
  const metresPerLng = 111320 * Math.cos((customer.lat * Math.PI) / 180);

  const dx = (worker.lng - customer.lng) * metresPerLng;
  const dy = (worker.lat - customer.lat) * metresPerLat;
  const distance = Math.hypot(dx, dy);

  const range = Math.max(150, distance * 1.25); // metres shown out to the outer ring
  const k = (RADIUS / range) * PX;
  const x = dx * k;
  const y = -dy * k;

  const move = "transform 2.5s linear"; // glide between GPS updates

  const standing = (px, py, extra = {}) => ({
    left: "50%",
    top: "50%",
    width: 76,
    height: 70,
    marginLeft: -38,
    marginTop: -70,
    transformOrigin: "50% 100%",
    transform: `translate3d(${px}px, ${py}px, 0) rotateX(${-TILT}deg)`,
    ...extra,
  });

  return (
    <div
      className="relative h-60 overflow-hidden rounded-2xl bg-lagoon-900"
      style={{ perspective: "760px" }}
      role="img"
      aria-label={`${name} is ${formatDistance(distance / 1000)} away`}
    >
      <p className="absolute left-3 top-3 z-10 flex items-center gap-2 text-xs font-bold text-lagoon-100">
        <span className="live-dot h-2 w-2 rounded-full bg-gold-400" aria-hidden="true" /> Live view
      </p>
      <p className="absolute right-3 top-3 z-10 text-xs text-lagoon-200">
        Outer ring {formatDistance(range / 1000)}
      </p>

      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: SIZE,
          height: SIZE,
          marginLeft: -SIZE / 2,
          marginTop: -SIZE / 2 + 24,
          transformStyle: "preserve-3d",
          transform: `rotateX(${TILT}deg)`,
        }}
      >
        <svg viewBox={`${-VIEW / 2} ${-VIEW / 2} ${VIEW} ${VIEW}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle r="104" fill="#1a1608" opacity="0.55" />
          {[33, 66, 100].map((r) => (
            <circle key={r} r={r} fill="none" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 4" />
          ))}
          <path d="M-104 0H104M0 -104V104" stroke="#d4af37" strokeOpacity="0.2" strokeWidth="1" />
        </svg>

        {/* customer's spot: pulsing ring on the floor */}
        <span
          aria-hidden="true"
          className="pulse-ring absolute rounded-full bg-aqua-400/50"
          style={{ left: "50%", top: "50%", width: 30, height: 30, marginLeft: -15, marginTop: -15 }}
        />

        {/* worker's shadow on the floor */}
        <span
          aria-hidden="true"
          className="absolute rounded-full bg-black/45 blur-[3px]"
          style={{
            left: "50%",
            top: "50%",
            width: 36,
            height: 14,
            marginLeft: -18,
            marginTop: -7,
            transform: `translate3d(${x}px, ${y}px, 0)`,
            transition: move,
          }}
        />

        {/* customer: stands in the middle */}
        <div className="flex flex-col items-center justify-end" style={standing(0, 0)}>
          <span className="mb-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-lagoon-900">You</span>
          <span className="tile3d grid h-9 w-9 place-items-center rounded-full border-[3px] border-white bg-lagoon-500 text-white">
            <FaHome aria-hidden="true" />
          </span>
          <span className="h-2 w-0.5 bg-white" />
        </div>

        {/* worker: stands upright and glides toward the customer */}
        <div
          className="flex flex-col items-center justify-end"
          style={standing(x, y, { transition: move })}
        >
          <span className="mb-1 max-w-full truncate rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold text-[#0a0a0a]">
            {name}
          </span>
          <span className="tile3d grid h-9 w-9 place-items-center rounded-full border-[3px] border-white bg-gold-500 text-[#0a0a0a]">
            <FaCar aria-hidden="true" />
          </span>
          <span className="h-2 w-0.5 bg-white" />
        </div>
      </div>
    </div>
  );
}
