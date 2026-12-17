import { Link } from "react-router-dom";

export function LogoMark({ size = 40 }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center overflow-hidden rounded-lg bg-transparent"
      style={{ width: size, height: size }}
    >
      <img
        src="/workerconnect-logo.png"
        alt=""
        width={size}
        height={size}
        className="h-full w-full rounded-lg object-contain"
      />
    </span>
  );
}

export default function Logo({ to = "/" }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-white"
      aria-label="WorkerConnect home"
    >
      <LogoMark />
      <span className="text-3d font-display text-xl font-extrabold tracking-tight text-on-surface">
        WorkerConnect
      </span>
    </Link>
  );
}
