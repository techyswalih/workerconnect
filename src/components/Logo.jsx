import { Link } from "react-router-dom";
import { FaCube } from "react-icons/fa";

export function LogoMark({ size = 40 }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-lg border border-neon-cyan/60 bg-electric-blue text-white shadow-lg"
      style={{ width: size, height: size, boxShadow: "0 0 18px -2px rgba(0,240,255,.55), inset 0 1px 0 rgba(255,255,255,.35)" }}
    >
      <FaCube style={{ width: size * 0.5, height: size * 0.5 }} />
    </span>
  );
}

export default function Logo({ to = "/" }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-neon-cyan"
      aria-label="WorkerConnect home"
    >
      <LogoMark />
      <span className="text-3d font-display text-xl font-extrabold tracking-tight text-on-surface">
        WorkerConnect
      </span>
    </Link>
  );
}
