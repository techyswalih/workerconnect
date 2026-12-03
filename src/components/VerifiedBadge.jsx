import { FaShieldAlt } from "react-icons/fa";

/** Shown only for workers whose ID the owner has approved. */
export default function VerifiedBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-lagoon-50 px-2 py-0.5 text-xs font-bold text-lagoon-800"
      title="WorkerConnect checked this worker's ID"
    >
      <FaShieldAlt aria-hidden="true" /> ID verified
    </span>
  );
}
