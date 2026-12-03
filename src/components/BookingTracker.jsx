import CallButton from "./CallButton";
import { useState } from "react";
import { FaCheckCircle } from "react-icons/fa";

import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
import LiveRadar from "./LiveRadar";
import CodePanel from "./CodePanel";
import CancelDialog from "./CancelDialog";
import SafetyKit from "./SafetyKit";
import { Spinner } from "./Loader";
import { useNow } from "../hooks/useNow";
import { useRegion } from "../context/RegionContext";
import toast from "react-hot-toast";
import { acceptWorkerCounter, rejectWorkerCounter, markDirectPaymentSent } from "../services/bookingService";
import { calculateDistance, etaMinutes, formatEta } from "../utils/distance";
import { timeAgo, toMillis } from "../utils/time";

const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));
const STEPS = ["Requested", "Accepted", "Started", "Completed"];

function Progress({ step }) {
  return (
    <ol className="mt-4 grid grid-cols-4 gap-2" aria-label="Progress">
      {STEPS.map((label, i) => (
        <li key={label}>
          <div className={`h-1.5 rounded-full ${i < step ? "bg-lagoon-600" : "bg-line"}`} />
          <p className={`mt-1.5 text-xs ${i < step ? "font-semibold text-lagoon-800" : "text-muted"}`}>
            {label}
          </p>
        </li>
      ))}
    </ol>
  );
}

/**
 * Customer-facing status card for their current booking.
 * `routeInfo` (road distance + time) comes from the map; without it
 * we fall back to a straight-line estimate.
 */
function BookingTracker({ booking, routeInfo, onCancel, onDismiss, onRate, onMessage, onRebook, busy }) {
  const now = useNow(1000);
  const { money, schedule, distance: formatDistance } = useRegion();
  const [confirming, setConfirming] = useState(false);
  const [acceptingCounter, setAcceptingCounter] = useState(false);
  const [rejectingCounter, setRejectingCounter] = useState(false);
  const [markingPaid, setMarkingPaid] = useState(false);
  const { status, workerName } = booking;

  const hasFix = finite(booking.workerLat) && finite(booking.workerLng);
  const hasDest = finite(booking.customerLat) && finite(booking.customerLng);

  const straightKm =
    hasFix && hasDest
      ? calculateDistance(
          Number(booking.workerLat),
          Number(booking.workerLng),
          Number(booking.customerLat),
          Number(booking.customerLng)
        )
      : null;

  const distanceKm = routeInfo?.distanceKm ?? straightKm;
  const eta = routeInfo?.durationMin ?? (straightKm != null ? etaMinutes(straightKm) : null);

  const updatedAt = toMillis(booking.locationUpdatedAt);
  const staleSeconds = updatedAt ? (now - updatedAt) / 1000 : null;
  const stale = staleSeconds != null && staleSeconds > 60;

  const step = { pending: 1, accepted: 2, started: 3, completed: 4 }[status] || 0;

  return (
    <section className="surface sheet-in p-4" aria-live="polite">
      <div className="flex items-center gap-3">
        <Avatar name={workerName} profession={booking.workerProfession} size={44} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold leading-tight">{workerName}</h2>
          <p className="text-sm text-muted">{booking.workerProfession || "Worker"}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {(booking.workDescription || booking.estimatedHours || booking.scheduledDate) && <div className="mt-3 rounded-xl bg-paper p-3 text-sm"><p><b>Work:</b> {booking.workDescription || "—"}</p><p className="mt-1"><b>Estimated duration:</b> {booking.estimatedHours ? `${booking.estimatedHours} hours` : "—"}</p><p className="mt-1"><b>Requested appointment:</b> {schedule(booking)}</p></div>}

      {status === "pending" && (
        <>
          <p className="mt-4 flex items-center gap-2 font-semibold text-[#8a6416]">
            <span className="live-dot h-2.5 w-2.5 rounded-full bg-gold-500" aria-hidden="true" />
            Waiting for {workerName} to accept…
          </p>
          <p className="mt-1 text-sm text-muted">
            We'll let you know as soon as they respond. You can stay on this page.
          </p>
          <div className="mt-3 rounded-xl border border-lagoon-200 bg-lagoon-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Your offer</p>
            <p className="font-display text-2xl font-extrabold text-lagoon-900">{money(booking.offeredAmount || 0)}</p>
            {booking.negotiationStatus === "countered" && (
              <div className="mt-3 rounded-lg bg-white p-3">
                <p className="text-sm font-bold">{workerName} suggests {money(booking.counterAmount)}</p>
                <p className="mt-1 text-xs text-muted">Accept this price to confirm the booking.</p>
                <button disabled={acceptingCounter} onClick={async () => {
                  setAcceptingCounter(true);
                  try { await acceptWorkerCounter(booking); toast.success("Counteroffer accepted. Your job is confirmed."); }
                  catch (error) { console.error(error); toast.error("Couldn't accept the counteroffer. Try again."); }
                  finally { setAcceptingCounter(false); }
                }} className="btn btn-ok mt-3 w-full">{acceptingCounter ? <Spinner /> : null} Accept {money(booking.counterAmount)}</button>
                <button disabled={rejectingCounter || acceptingCounter} onClick={async () => { setRejectingCounter(true); try { await rejectWorkerCounter(booking.id); toast.success("Counteroffer declined."); } catch (error) { console.error(error); toast.error("Couldn't decline the counteroffer."); } finally { setRejectingCounter(false); } }} className="btn btn-danger mt-2 w-full">{rejectingCounter ? <Spinner /> : null} Reject counteroffer</button>
              </div>
            )}
            {booking.negotiationStatus === "pending_worker" && <p className="mt-1 text-xs text-muted">Waiting for the worker to accept or suggest another price.</p>}
          </div>
          <Progress step={step} />
          <button onClick={() => setConfirming(true)} disabled={busy} className="btn btn-sm btn-danger mt-4 w-full">
            {busy && <Spinner />} Cancel request
          </button>
        </>
      )}

      {status === "accepted" && (
        <>
          {hasFix && hasDest && (
            <div className="mt-4">
              <LiveRadar
                name={workerName}
                worker={{ lat: Number(booking.workerLat), lng: Number(booking.workerLng) }}
                customer={{ lat: Number(booking.customerLat), lng: Number(booking.customerLng) }}
              />
            </div>
          )}

          {hasFix ? (
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm text-muted">Arriving in about</p>
                <p className="font-display text-4xl font-extrabold leading-none text-lagoon-800">
                  {formatEta(eta)}
                </p>
              </div>
              <p className="pb-1 text-right text-sm text-muted">
                <b className="text-base text-ink">{formatDistance(distanceKm)}</b>
                <br />
                away
              </p>
            </div>
          ) : (
            <p className="mt-4 flex items-center gap-2 font-semibold text-lagoon-800">
              <Spinner /> {workerName} accepted. Waiting for their live location…
            </p>
          )}

          {hasFix && (
            <p className={`mt-3 text-sm ${stale ? "font-semibold text-bad" : "text-muted"}`}>
              {stale
                ? `No update for ${timeAgo(updatedAt, now).replace(" ago", "")}. ${workerName} may have lost signal.`
                : `Live · updated ${updatedAt ? timeAgo(updatedAt, now) : "just now"}`}
              {!stale && !routeInfo && " · straight-line estimate"}
            </p>
          )}

          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Agreed worker payment</p>
            <p className="font-display text-2xl font-extrabold text-emerald-900">{money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
          </div>
          <CodePanel booking={booking} />
          <button type="button" onClick={() => onMessage?.(booking)} className="btn btn-sm btn-gold mt-3 w-full">Message {workerName}</button>
          <SafetyKit booking={booking} />

          <Progress step={step} />

          <div className="mt-4 flex gap-2">
            <CallButton booking={booking} className="btn btn-sm btn-outline flex-1" />
            <button onClick={() => setConfirming(true)} disabled={busy} className="btn btn-sm btn-danger flex-1">
              {busy && <Spinner />} Cancel
            </button>
          </div>
        </>
      )}

      {status === "started" && (
        <>
          <p className="mt-4 flex items-center gap-2 font-semibold text-lagoon-800">
            <span className="live-dot h-2.5 w-2.5 rounded-full bg-ok" aria-hidden="true" />
            Work in progress. {workerName} is with you.
          </p>
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Agreed worker payment</p>
            <p className="font-display text-2xl font-extrabold text-emerald-900">{money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
            <p className="mt-1 text-sm text-emerald-900">This is the agreed price. The payment reminder will appear when the worker finishes.</p>
          </div>
          <CodePanel booking={booking} />
          <button type="button" onClick={() => onMessage?.(booking)} className="btn btn-sm btn-gold mt-3 w-full">Message {workerName}</button>
          <SafetyKit booking={booking} />
          <Progress step={step} />
          <CallButton booking={booking} className="btn btn-sm btn-outline mt-4 w-full" />
        </>
      )}

      {status === "rejected" && (
        <>
          <p className="mt-4 font-semibold text-bad">{workerName} can't take this job.</p>
          <p className="mt-1 text-sm text-muted">Pick another worker from the list below.</p>
          <button onClick={onDismiss} className="btn btn-sm btn-soft mt-4 w-full">
            Choose another worker
          </button>
        </>
      )}

      {status === "completed" && (
        <>
          <p className="mt-4 flex items-center gap-2 font-semibold text-ok">
            <FaCheckCircle aria-hidden="true" /> {workerName} marked this job as complete.
          </p>
          <div className="mt-4 rounded-xl border border-line bg-paper p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-lagoon-800">Pay the worker directly</p>
            <p className="font-display text-3xl font-extrabold text-lagoon-900">{money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
            <p className="mt-1 text-sm text-muted">Pay {workerName} directly by {booking.paymentMethod || "cash or an agreed method"}. WorkerConnect does not collect this service payment.</p>
            {booking.directPaymentStatus === "paid" ? (
              <p className="mt-3 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-900">Payment confirmed by both you and the worker.</p>
            ) : booking.customerMarkedPaid ? (
              <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">You marked this as paid. Waiting for the worker to confirm receipt.</p>
            ) : (
              <button
                type="button"
                disabled={markingPaid}
                onClick={async () => {
                  setMarkingPaid(true);
                  try { await markDirectPaymentSent(booking.id); toast.success("Payment marked as sent. The worker will confirm receipt."); }
                  catch (error) { console.error(error); toast.error("Couldn't update payment status. Please try again."); }
                  finally { setMarkingPaid(false); }
                }}
                className="btn btn-ok mt-3 w-full"
              >{markingPaid ? <Spinner /> : null} I paid the worker directly</button>
            )}
          </div>
          <Progress step={4} />
          {booking.reviewed ? (
            <p className="mt-4 text-sm text-muted">
              You rated {workerName} <b className="text-ink">{booking.rating}★</b>. Thank you!
            </p>
          ) : (
            <button onClick={onRate} className="btn btn-sm btn-gold mt-4 w-full">
              Rate {workerName}
            </button>
          )}
          {onRebook && (
            <button onClick={() => onRebook(booking)} className="btn btn-sm btn-primary mt-3 w-full">
              Book {workerName} again
            </button>
          )}
          <button onClick={onDismiss} className="btn btn-sm btn-soft mt-3 w-full">
            Done
          </button>
        </>
      )}

      {confirming && (
        <CancelDialog
          title={`Cancel your request to ${workerName}?`}
          message={
            status === "accepted"
              ? `${workerName} has already accepted and may be on the way. They'll be told you cancelled.`
              : "The worker hasn't answered yet. You can book someone else straight after."
          }
          busy={busy}
          onCancel={() => setConfirming(false)}
          onConfirm={async (reason) => {
            await onCancel(reason);
            setConfirming(false);
          }}
        />
      )}
    </section>
  );
}

export default BookingTracker;
