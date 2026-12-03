import { FaSpinner } from "react-icons/fa";

export function Spinner({ className = "" }) {
  return <FaSpinner className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function FullPageLoader({ label = "Loading…" }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper" role="status">
      <div className="flex items-center gap-3 text-lagoon-700">
        <Spinner className="text-xl" />
        <span className="font-semibold">{label}</span>
      </div>
    </div>
  );
}
