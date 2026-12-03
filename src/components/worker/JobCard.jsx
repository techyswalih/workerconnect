import CallButton from "../CallButton";
import { useState } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaFlagCheckered,
  FaKey,
  FaLocationArrow,
} from "react-icons/fa";

import Avatar from "../Avatar";
import ConfirmDialog from "../ConfirmDialog";
import StatusBadge from "../StatusBadge";
import { Spinner } from "../Loader";
import { useNow } from "../../hooks/useNow";
import { useRegion } from "../../context/RegionContext";
import { calculateDistance } from "../../utils/distance";
import { timeAgo, toMillis } from "../../utils/time";

const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));

const STEPS = ["Accepted", "Started", "Completed"];
const STEP_OF = { accepted: 1, started: 2, completed: 3 };

function JobSteps({ status }) {
  const done = STEP_OF[status] || 0;
  return (
    <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Job progress">
      {STEPS.map((label, i) => (
        <li key={label}>
          <div className={`h-1.5 rounded-full ${i < done ? "bg-plum-600" : "bg-line"}`} />
          <p className={`mt-1.5 text-xs ${i < done ? "font-bold text-plum-800" : "text-muted"}`}>{label}</p>
        </li>
      ))}
    </ol>
  );
}

/** One job: new request, active job (accepted or started) or history. */
export default function JobCard({ booking, myCoords, busy, blocked, onAccept, onReject, onStart, onComplete }) {
  const { distance: formatDistance } = useRegion();
  const now = useNow(30000);
  const [confirmDecline, setConfirmDecline] = useState(false);

  const hasDest = finite(booking.customerLat) && finite(booking.customerLng);
  const km =
    hasDest && myCoords
      ? calculateDistance(myCoords.lat, myCoords.lng, Number(booking.customerLat), Number(booking.customerLng))
      : null;
  const created = toMillis(booking.createdAt);
  const { status } = booking;
  const live = status === "accepted" || status === "started";

  return (
    <article
      className={`stagger-in overflow-hidden rounded-2xl border bg-white shadow-lift ${
        status === "pending" ? "border-saffron-400/60" : live ? "border-plum-600/30" : "border-line"
      }`}
    >
      {status === "pending" && <div className="h-1 bg-saffron-400" aria-hidden="true" />}
      {live && <div className="h-1 bg-plum-600" aria-hidden="true" />}

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Avatar name={booking.customerName} profession="Other" size={48} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="truncate text-lg font-bold">{booking.customerName || "Customer"}</h3>
              <StatusBadge status={status} />
            </div>

            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <FaClock className="text-xs" aria-hidden="true" />
                {created ? `Requested ${timeAgo(created, now)}` : "Just requested"}
              </span>
              {km != null && live && <span>· {formatDistance(km)} from you</span>}
              {status === "completed" && booking.photoCount ? <span>· {booking.photoCount} photos uploaded</span> : null}
            </p>
          </div>
        </div>

        <section className="mt-4 rounded-xl border border-lagoon-200 bg-lagoon-50 p-4" aria-label="Customer work description">
          <p className="text-xs font-extrabold uppercase tracking-wide text-lagoon-800">Customer's work description</p>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
            {booking.workDescription?.trim() || "The customer hasn't provided a work description."}
          </p>
          {booking.estimatedHours ? (
            <p className="mt-2 text-xs font-semibold text-lagoon-900">Estimated duration: {booking.estimatedHours} hours</p>
          ) : null}
        </section>

        {live && <JobSteps status={status} />}

        {status === "pending" && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
            <button
              onClick={() => onAccept(booking)}
              disabled={busy || blocked}
              title={blocked ? "Pay your platform fees to accept new jobs" : undefined}
              className="btn btn-ok sm:flex-1"
            >
              {busy && <Spinner />} Accept job
            </button>
            <button onClick={() => setConfirmDecline(true)} disabled={busy} className="btn btn-danger sm:flex-1">
              Decline
            </button>
          </div>
        )}

        {status === "accepted" && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {hasDest && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${booking.customerLat},${booking.customerLng}&travelmode=driving`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <FaLocationArrow aria-hidden="true" /> Directions
                </a>
              )}
              <CallButton booking={booking} className="btn btn-outline btn-sm" />
            </div>

            <div className="rounded-xl bg-plum-600/8 p-3 text-sm text-plum-900">
              <b>When you arrive:</b> ask the customer for their start code. You can't start the job without it.
            </div>

            <button onClick={() => onStart(booking)} disabled={busy} className="btn btn-plum btn-lg w-full">
              <FaKey aria-hidden="true" /> I've arrived. Enter start code
            </button>
          </div>
        )}

        {status === "started" && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <CallButton booking={booking} className="btn btn-outline btn-sm" />
            </div>

            <div className="rounded-xl bg-plum-600/8 p-3 text-sm text-plum-900">
              <b>Work in progress.</b> When you're done, add photos and enter the customer's end code to complete the job.
            </div>

            <button onClick={() => onComplete(booking)} disabled={busy} className="btn btn-ok btn-lg w-full">
              <FaFlagCheckered aria-hidden="true" /> Finish job. Enter end code
            </button>
          </div>
        )}

        {status === "completed" && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-ok">
            <FaCheckCircle aria-hidden="true" /> Completed and verified with the customer's end code.
          </p>
        )}
      </div>

      {confirmDecline && (
        <ConfirmDialog
          title={`Decline ${booking.customerName || "this"} request?`}
          message="The customer will be told so they can pick another worker."
          confirmLabel="Yes, decline"
          cancelLabel="Keep it"
          onCancel={() => setConfirmDecline(false)}
          onConfirm={() => {
            setConfirmDecline(false);
            onReject(booking);
          }}
        />
      )}
    </article>
  );
}
