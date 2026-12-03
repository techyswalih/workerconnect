import toast from "react-hot-toast";
import { FaPhoneAlt, FaShareAlt, FaShieldAlt } from "react-icons/fa";

import { useRegion } from "../context/RegionContext";

/**
 * Safety toolkit (like the one in Uber): one tap to the local emergency number,
 * and a button that shares the booking details with someone you trust.
 * Emergency numbers follow the selected country.
 */
export default function SafetyKit({ booking }) {
  const { region, schedule } = useRegion();

  const shareText = [
    `I booked ${booking.workerName || "a worker"}${booking.workerProfession ? ` (${booking.workerProfession})` : ""} on WorkerConnect.`,
    booking.scheduledDate ? `Appointment: ${schedule(booking)}` : null,
    booking.workDescription ? `Job: ${booking.workDescription}` : null,
    "Please check on me if you don't hear back.",
  ]
    .filter(Boolean)
    .join("\n");

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "My WorkerConnect booking", text: shareText });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      toast.success("Booking details copied. Paste them to a friend or family member.");
    } catch (err) {
      if (err?.name !== "AbortError") toast.error("Couldn't share. Try again.");
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-line bg-paper p-3">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
        <FaShieldAlt aria-hidden="true" /> Safety
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={share} className="btn btn-sm btn-outline">
          <FaShareAlt aria-hidden="true" /> Share details
        </button>
        <a href={`tel:${region.emergency}`} className="btn btn-sm btn-danger">
          <FaPhoneAlt aria-hidden="true" /> Emergency {region.emergency}
        </a>
      </div>
      <p className="mt-2 text-xs text-muted">
        {region.name} emergency number. The start and finish codes keep the job private to the two of you.
      </p>
    </div>
  );
}
