import { Link } from "react-router-dom";

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#d4af37" />
      <path
        d="M14 46c10 0 8-14 18-14s8-10 18-10"
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="46" r="5" fill="#0a0a0a" />
      <circle cx="50" cy="22" r="5" fill="#0a0a0a" />
    </svg>
  );
}

export default function Logo({ light = false, to = "/" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="WorkerConnect home">
      <LogoMark />
      <span
        className={`text-3d-sm font-display text-xl font-extrabold tracking-tight ${
          light ? "text-white" : "text-lagoon-900"
        }`}
      >
        WorkerConnect
      </span>
    </Link>
  );
}
