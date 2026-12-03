import CallButton from "../components/CallButton";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  FaCheckCircle,
  FaComments,
  FaExclamationTriangle,
  FaLocationArrow,
  FaMapMarkerAlt,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import CompleteJobModal from "../components/CompleteJobModal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyArt from "../components/EmptyArt";
import StatusBadge from "../components/StatusBadge";
import Stars from "../components/StarRating";
import { useRatings } from "../hooks/useRatings";
import { Spinner } from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useNow } from "../hooks/useNow";
import { useWorkerPresence } from "../hooks/useWorkerPresence";
import { useWorkerFees } from "../hooks/useFees";
import FeesCard from "../components/FeesCard";
import ChatPopup from "../components/chat/ChatPopup";
import { MAX_UNPAID_JOBS, summarizeFees } from "../utils/fees";
import { useLiveLocationSharing } from "../hooks/useLiveLocationSharing";
import {
  ACTIVE_STATUSES,
  acceptCustomerOffer,
  counterBookingPrice,
  listenWorkerBookings,
  rejectBooking,
  startWork,
  confirmDirectPaymentReceived,
} from "../services/bookingService";
import { calculateDistance } from "../utils/distance";
import { useRegion } from "../context/RegionContext";
import { CODE_LENGTH, cleanCode, isCode } from "../utils/codes";
import { timeAgo, toMillis } from "../utils/time";
import { createBookingNotification } from "../services/notificationService";

const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));

/* ------------------------------ online switch ------------------------------ */

function PresenceCard({ presence, blocked }) {
  const { online, saving, loading, hasProfile, error, setOnline, live } = presence;

  if (loading) return <div className="surface skeleton h-24" aria-hidden="true" />;
  if (!hasProfile) return null;

  return (
    <section
      className={`surface p-4 transition-colors duration-300 sm:p-5 ${online ? "border-line bg-white" : ""}`}
      aria-label="Online status"
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold">
            <span
              className={`h-3 w-3 rounded-full ${online ? "live-dot bg-ok" : "bg-[#9aa1ac]"}`}
              aria-hidden="true"
            />
            {online ? "You're online" : "You're offline"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {online
              ? live.status === "live"
                ? "Customers see your live location and distance on the map. Keep this page open."
                : "Getting your live location so customers can find you. Keep this page open."
              : "Customers can't see you. Switch on to start getting requests."}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label="Online"
          onClick={() => setOnline(!online)}
          disabled={saving || (!online && blocked)}
          className={`relative h-9 w-16 shrink-0 rounded-full shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)] transition-colors duration-300 disabled:opacity-60 ${
            online ? "bg-ok" : "bg-line"
          }`}
        >
          <span
            className={`absolute left-1 top-1 h-7 w-7 rounded-full bg-white shadow-lift transition-transform duration-300 ${
              online ? "translate-x-7" : ""
            }`}
          />
        </button>
      </div>

      {online && (live.status === "denied" || live.status === "error" || (live.status === "starting" && live.message)) && (
        <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          {live.message}
        </p>
      )}

      {!online && blocked && (
        <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          Pay your platform fees below to go online again.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          {error}
        </p>
      )}
    </section>
  );
}

/* ----------------------- live-sharing status banner ----------------------- */

function SharingBanner({ sharing, activeCount }) {
  const now = useNow(1000);

  if (activeCount === 0) {
    return (
      <div className="surface flex items-start gap-3 p-4">
        <FaMapMarkerAlt className="mt-1 text-lagoon-600" aria-hidden="true" />
        <p className="text-sm text-muted">
          <b className="text-ink">Your location is private.</b> It's only shared with a customer after you
          accept their job, and it stops when the job ends.
        </p>
      </div>
    );
  }

  const problem = sharing.status === "denied" || sharing.status === "error";

  return (
    <div
      className={`rounded-2xl border p-4 ${
        problem ? "border-[#e5b9c3] bg-[#f7e4e8]" : "border-lagoon-200 bg-lagoon-50"
      }`}
      role="status"
    >
      <div className="flex items-start gap-3">
        {problem ? (
          <FaExclamationTriangle className="mt-1 text-bad" aria-hidden="true" />
        ) : (
          <span className="relative mt-1.5 grid h-3 w-3 place-items-center" aria-hidden="true">
            <span className="pulse-ring absolute h-3 w-3 rounded-full bg-ok/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-ok" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          {problem ? (
            <>
              <p className="font-bold text-bad">Customers can't see your location</p>
              <p className="mt-1 text-sm">{sharing.error}</p>
            </>
          ) : sharing.status === "sharing" ? (
            <>
              <p className="font-bold text-lagoon-900">
                Sharing live location for {activeCount} {activeCount === 1 ? "job" : "jobs"}
              </p>
              <p className="mt-1 text-sm text-muted">
                {sharing.accuracy != null && `Accuracy ±${Math.round(sharing.accuracy)} m · `}
                {sharing.lastSentAt ? `sent ${timeAgo(sharing.lastSentAt, now)}` : "sending your first update…"}
              </p>
            </>
          ) : (
            <p className="flex items-center gap-2 font-bold text-lagoon-900">
              <Spinner /> Getting a GPS signal…
            </p>
          )}

          {!problem && (
            <p className="mt-2 text-xs text-muted">
              Keep this page open while you travel. Phones pause location when the screen is locked, so we keep
              it awake for you.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ request card ------------------------------ */

function RequestCard({ booking, myCoords, busy, blocked, onAccept, onReject, onComplete, onCounter, onMessage }) {
  const { money, schedule, dateTime, distance: formatDistance, toStored, region } = useRegion();
  const now = useNow(30000);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [code, setCode] = useState("");
  const [starting, setStarting] = useState(false);
  const [counterAmount, setCounterAmount] = useState("");
  const [showCounter, setShowCounter] = useState(false);

  const handleStart = async (e) => {
    e.preventDefault();
    setStarting(true);
    try {
      await startWork(booking.id, code);
      toast.success("Work started.");
    } catch (err) {
      console.error(err);
      toast.error(
        err.code === "permission-denied"
          ? "Firebase blocked this update. Make sure the latest firestore.rules are deployed, and confirm the customer gave you the START code for this booking."
          : "Couldn't start the work. Check your connection and try again."
      );
    } finally {
      setStarting(false);
    }
  };
  const hasDest = finite(booking.customerLat) && finite(booking.customerLng);
  const km =
    hasDest && myCoords
      ? calculateDistance(myCoords.lat, myCoords.lng, Number(booking.customerLat), Number(booking.customerLng))
      : null;
  const created = toMillis(booking.createdAt);

  return (
    <article className="surface stagger-in p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar name={booking.customerName} profession="Other" size={48} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="truncate text-lg font-bold">{booking.customerName || "Customer"}</h3>
            <StatusBadge status={booking.status} />
          </div>

          <p className="mt-1 text-sm text-muted">
            {created ? `Requested ${timeAgo(created, now)}` : "Just requested"}
            {km != null && ` · ${formatDistance(km)} from you`}
            {booking.status === "completed" && booking.photoCount ? ` · ${booking.photoCount} photos uploaded` : ""}
          </p>
        </div>
      </div>

      <section className="mt-4 rounded-xl border border-lagoon-200 bg-lagoon-50 p-4" aria-label="Customer work description">
        <p className="text-xs font-extrabold uppercase tracking-wide text-lagoon-800">Customer's work description</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
          {booking.workDescription?.trim() || "The customer hasn't provided a work description."}
        </p>
      </section>

      <div className="mt-2 grid gap-2 rounded-xl bg-paper p-3 text-sm sm:grid-cols-2">
        <p><b>Estimated duration:</b> {booking.estimatedHours ? `${booking.estimatedHours} hours` : "Not provided"}</p>
        <p><b>Customer contact:</b> Use “Call customer” once you accept. Numbers stay private.</p>
        <p><b>Your daily rate:</b> {money(booking.workerCharge || 0)}/day</p>
        <p><b>Booking date:</b> {created ? dateTime(created) : "Just now"}</p>
        <p className="sm:col-span-2"><b>Requested appointment:</b> {schedule(booking)}</p>
      </div>

      {booking.status === "pending" && (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-lagoon-200 bg-lagoon-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Customer's price offer</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-lagoon-900">{money(booking.offeredAmount || 0)}</p>
            <p className="mt-1 text-xs text-muted">Your listed typical fee: {money(booking.workerCharge || 0)}/day</p>
            {booking.negotiationStatus === "countered" && <p className="mt-2 text-sm font-semibold text-amber-700">You sent a counteroffer of {money(booking.counterAmount)}. Waiting for the customer.</p>}
          </div>
          {booking.negotiationStatus !== "countered" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => onAccept(booking)} disabled={busy || blocked} title={blocked ? "Pay your platform fees to accept new jobs" : undefined} className="btn btn-ok">
                  {busy && <Spinner />} Accept {money(booking.offeredAmount || 0)}
                </button>
                <button onClick={() => setShowCounter((v) => !v)} disabled={busy} className="btn btn-primary">Suggest another price</button>
              </div>
              {showCounter && (
                <form onSubmit={(e) => { e.preventDefault(); onCounter(booking, toStored(Number(counterAmount))); setShowCounter(false); }} className="rounded-xl border border-line p-3">
                  <label className="text-sm font-bold" htmlFor={`counter-${booking.id}`}>Your counteroffer ({region.symbol})</label>
                  <input id={`counter-${booking.id}`} type="number" min="1" max="1000000" step="1" required value={counterAmount} onChange={(e) => setCounterAmount(e.target.value)} className="field mt-2" placeholder="Enter your price" />
                  <button type="submit" disabled={busy || !(Number(counterAmount) > 0)} className="btn btn-primary mt-2 w-full">Send counteroffer</button>
                </form>
              )}
            </>
          )}
          <button onClick={() => setConfirmDecline(true)} disabled={busy} className="btn btn-danger w-full">Decline</button>
        </div>
      )}

      {booking.status === "accepted" && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => onMessage?.(booking)} className="btn btn-gold btn-sm">Message customer</button>
            <div className="flex flex-wrap gap-2">
            {hasDest && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${booking.customerLat},${booking.customerLng}&travelmode=driving`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                <FaLocationArrow aria-hidden="true" /> Open directions
              </a>
            )}
            <CallButton booking={booking} className="btn btn-outline btn-sm" />
            </div>
          </div>

          <form onSubmit={handleStart} className="rounded-2xl bg-lagoon-50 p-3">
            <label htmlFor={`start-${booking.id}`} className="text-sm font-bold">
              Start code from the customer
            </label>
            <p className="text-xs text-muted">
              When you arrive, ask the customer for the {CODE_LENGTH}-digit start code shown in their app.
            </p>
            <div className="mt-2 flex gap-2">
              <input
                id={`start-${booking.id}`}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH}
                value={code}
                onChange={(e) => setCode(cleanCode(e.target.value))}
                placeholder="••••••"
                className="field text-center font-display text-xl tracking-[0.3em]"
              />
              <button type="submit" disabled={!isCode(code) || starting} className="btn btn-ok">
                {starting && <Spinner />} Start work
              </button>
            </div>
          </form>
        </div>
      )}

      {booking.status === "started" && (
        <div className="mt-4 space-y-3">
          <p className="text-sm font-semibold text-lagoon-800">
            Work in progress. When you finish, ask the customer for the end code.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onMessage?.(booking)} className="btn btn-gold btn-sm">Message customer</button>
            <CallButton booking={booking} className="btn btn-outline btn-sm" />
            <button onClick={() => onComplete(booking)} disabled={busy} className="btn btn-ok btn-sm">
              {busy ? <Spinner /> : <FaCheckCircle aria-hidden="true" />} Finish work
            </button>
          </div>
        </div>
      )}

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

function WorkerAnalytics({ bookings }) {
  const { money, weekday, date } = useRegion();
  const completed = bookings.filter((b) => b.status === "completed");
  const earnings = (items) => items.reduce((sum, b) => sum + Number(b.agreedAmount ?? 0), 0);
  const totalHours = completed.reduce((sum, b) => {
    const start = toMillis(b.startedAt), end = toMillis(b.completedAt);
    return sum + (start && end && end >= start ? (end - start) / 3600000 : 0);
  }, 0);
  const now = Date.now();
  const weekStart = now - 7 * 86400000;
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const weekly = completed.filter((b) => toMillis(b.completedAt) >= weekStart);
  const monthly = completed.filter((b) => toMillis(b.completedAt) >= monthStart);
  const daily = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now - (6 - i) * 86400000); day.setHours(0,0,0,0);
    const next = day.getTime() + 86400000;
    const jobs = completed.filter((b) => toMillis(b.completedAt) >= day.getTime() && toMillis(b.completedAt) < next);
    return { label: weekday(day), amount: earnings(jobs), count: jobs.length };
  });
  const max = Math.max(1, ...daily.map((d) => d.amount));
  const weeklyJobs = daily.map((d) => d.count);
  const weeklyHours = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now - (6 - i) * 86400000); day.setHours(0,0,0,0);
    const next = day.getTime() + 86400000;
    return completed.filter(b => toMillis(b.completedAt) >= day.getTime() && toMillis(b.completedAt) < next)
      .reduce((sum,b) => { const a=toMillis(b.startedAt), z=toMillis(b.completedAt); return sum + (a && z && z>=a ? (z-a)/3600000 : 0); },0);
  });
  const maxJobs = Math.max(1, ...weeklyJobs), maxHours = Math.max(1, ...weeklyHours);
  const monthWeeks = Array.from({length:5}, (_,i) => {
    const start = monthStart + i*7*86400000, end = Math.min(monthStart+(i+1)*7*86400000, now+86400000);
    const jobs = monthly.filter(b => toMillis(b.completedAt)>=start && toMillis(b.completedAt)<end);
    return { label:`W${i+1}`, amount:earnings(jobs) };
  });
  const maxMonth = Math.max(1,...monthWeeks.map(x=>x.amount));
  return <section className="space-y-4" aria-label="Worker analytics">
    <div><h2 className="text-xl font-bold">Your analytics</h2><p className="text-sm text-muted">Calculated from your actual booking records. Only completed jobs count toward earnings.</p></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[["Total earnings", money(earnings(completed))],["Completed jobs", completed.length],["Accepted jobs", bookings.filter(b=>b.status==="accepted").length],["Pending requests", bookings.filter(b=>b.status==="pending").length],["Working hours", `${totalHours.toFixed(1)} hrs`],["This month", money(earnings(monthly))]].map(([label,value])=><div key={label} className="surface p-4"><p className="text-xs font-semibold text-muted">{label}</p><p className="mt-1 font-display text-2xl font-extrabold text-lagoon-900">{value}</p></div>)}
    </div>
    {completed.length ? <div className="grid gap-4 md:grid-cols-2">
      <div className="surface p-4"><h3 className="font-bold">Weekly earnings</h3><p className="text-sm text-muted">Last 7 days · {money(earnings(weekly))}</p><div className="mt-4 flex h-32 items-end gap-2">{daily.map(d=><div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><div title={money(d.amount)} className="w-full rounded-t-md bg-lagoon-500" style={{height:`${d.amount ? Math.max(5,d.amount/max*100) : 0}%`}}/><span className="text-xs text-muted">{d.label}</span></div>)}</div></div>
      <div className="surface p-4"><h3 className="font-bold">Monthly earnings</h3><p className="text-sm text-muted">Current month · {money(earnings(monthly))}</p><div className="mt-4 flex h-32 items-end gap-2">{monthWeeks.map(w=><div key={w.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><div title={money(w.amount)} className="w-full rounded-t-md bg-lagoon-500" style={{height:`${w.amount ? Math.max(5,w.amount/maxMonth*100) : 0}%`}}/><span className="text-xs text-muted">{w.label}</span></div>)}</div><p className="mt-2 text-xs text-muted">{monthly.length} completed jobs this month</p></div>
      <div className="surface p-4"><h3 className="font-bold">Completed jobs · last 7 days</h3><div className="mt-4 flex h-32 items-end gap-2">{daily.map((d,i)=><div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><div title={`${d.count} jobs`} className="w-full rounded-t-md bg-lagoon-500" style={{height:`${d.count ? Math.max(5,d.count/maxJobs*100) : 0}%`}}/><span className="text-xs text-muted">{d.label}</span></div>)}</div></div>
      <div className="surface p-4"><h3 className="font-bold">Working hours · last 7 days</h3><div className="mt-4 flex h-32 items-end gap-2">{weeklyHours.map((h,i)=><div key={daily[i].label} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><div title={`${h.toFixed(1)} hours`} className="w-full rounded-t-md bg-lagoon-500" style={{height:`${h ? Math.max(5,h/maxHours*100) : 0}%`}}/><span className="text-xs text-muted">{daily[i].label}</span></div>)}</div></div>
    </div> : <div className="surface p-5 text-sm text-muted">No completed booking history yet. Your earnings charts will appear after your first completed job.</div>}
    {completed.length > 0 && <div className="surface p-4"><h3 className="font-bold">Earnings history · recent completed jobs</h3><div className="mt-3 divide-y divide-line">{completed.slice(0,6).map(b=><div key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm"><div><p className="font-semibold">{b.workDescription || b.customerName || "Completed job"}</p><p className="text-xs text-muted">{b.completedAt?.toDate ? date(b.completedAt.toDate()) : "Completed"} · {Number(b.estimatedHours || 0) || "—"} hrs</p></div><b className="text-lagoon-800">{money(b.agreedAmount ?? 0)}</b></div>)}</div></div>}
  </section>;
}

/* --------------------------------- page ---------------------------------- */

function DirectPaymentConfirmCard({ booking, onConfirmed, busy }) {
  const { money } = useRegion();
  return (
    <article className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-bold">{booking.customerName || "Customer"} · {money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
        <p className="mt-1 text-sm text-muted">Customer says they paid you directly by {booking.paymentMethod || "the agreed method"}. Confirm only after you have received it.</p>
      </div>
      <button type="button" onClick={() => onConfirmed(booking)} disabled={busy} className="btn btn-ok shrink-0">
        {busy ? <Spinner /> : <FaCheckCircle aria-hidden="true" />} Confirm received
      </button>
    </article>
  );
}

function WorkerDashboard() {
  const { user, profile } = useAuth();
  const { money } = useRegion();
  const { stats } = useRatings();
  const myStat = stats[user?.uid];
  const presence = useWorkerPresence(user?.uid);
  const { fees, loading: feesLoading, error: feesError } = useWorkerFees(user?.uid);
  const blocked = summarizeFees(fees).due.length >= MAX_UNPAID_JOBS;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [chatBooking, setChatBooking] = useState(null);
  const [showReviews, setShowReviews] = useState(false);
  const [showPastBookings, setShowPastBookings] = useState(false);
  const seen = useRef(null);

  useEffect(() => {
    if (!user) return;

    return listenWorkerBookings(
      user.uid,
      (data) => {
        // Announce requests that arrive while this page is open.
        if (seen.current) {
          data.forEach((booking) => {
            const previous = seen.current.get(booking.id);
            if (!previous && booking.status === "pending") {
              toast(`New job request from ${booking.customerName || "a customer"}`, { icon: "🔔" });
              createBookingNotification({
                recipientId: user.uid, actorId: booking.customerId, bookingId: booking.id,
                title: "New job request", body: `${booking.customerName || "A customer"} sent you a booking request.`,
              }).catch((error) => console.warn("Notification could not be saved:", error));
            } else if (previous && previous !== booking.status && ["accepted", "rejected", "started", "completed"].includes(booking.status)) {
              const labels = {
                accepted: ["Booking accepted", "The worker accepted the booking."],
                rejected: ["Booking declined", "The worker declined the booking."],
                started: ["Work started", "The worker started the job."],
                completed: ["Work completed", "The worker marked the job completed."],
              };
              const [title, body] = labels[booking.status];
              createBookingNotification({
                recipientId: booking.customerId, actorId: user.uid, bookingId: booking.id, title, body,
              }).catch((error) => console.warn("Notification could not be saved:", error));
            }
          });
        }
        seen.current = new Map(data.map((b) => [b.id, b.status]));

        setBookings(data);
        setLoadError(null);
        setLoading(false);
      },
      (error) => {
        setLoadError(
          error.code === "permission-denied"
            ? "Your requests can't be read. Check the Firestore rules for the bookings collection."
            : "Couldn't load your requests. Check your connection."
        );
        setLoading(false);
      }
    );
  }, [user]);

  const pending = bookings.filter((b) => b.status === "pending");
  const accepted = bookings.filter((b) => b.status === "accepted");
  const inProgress = bookings.filter((b) => b.status === "started");
  const activeCount = accepted.length + inProgress.length;
  const history = bookings.filter((b) => !ACTIVE_STATUSES.includes(b.status));
  const directPaymentsToConfirm = bookings.filter((b) => b.status === "completed" && b.customerMarkedPaid === true && b.workerConfirmedPaid !== true);

  // Starts by itself for accepted jobs, resumes after a refresh, stops when jobs end.
  const sharing = useLiveLocationSharing(accepted.map((b) => b.id));

  const run = (booking, action, success, failure) => async () => {
    setBusyId(booking.id);
    try {
      await action(booking.id);
      if (success) toast.success(success);
    } catch (error) {
      console.error(error);
      toast.error(failure);
    } finally {
      setBusyId(null);
    }
  };

  const handleAccept = async (b) => {
    if (blocked) return toast.error("You have unpaid platform fees. Pay them to accept new jobs.");
    setBusyId(b.id);
    try {
      await acceptCustomerOffer(b);
      toast.success("Price accepted. Job confirmed.");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't accept this offer. Try again.");
    } finally { setBusyId(null); }
  };
  const handleCounter = async (b, amount) => {
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) return toast.error("Enter a valid price.");
    setBusyId(b.id);
    try {
      await counterBookingPrice(b.id, amount);
      toast.success("Counteroffer sent to the customer.");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't send your counteroffer. Try again.");
    } finally { setBusyId(null); }
  };
  const handleReject = (b) => run(b, rejectBooking, "Request declined.", "Couldn't decline the request. Try again.")();
  const handleComplete = (b) => setCompleting(b); // opens the photo dialog
  const handleConfirmDirectPayment = async (booking) => {
    setBusyId(booking.id);
    try {
      await confirmDirectPaymentReceived(booking.id);
      toast.success("Direct payment receipt confirmed.");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't confirm receipt. Refresh and try again.");
    } finally {
      setBusyId(null);
    }
  };

  const cardProps = { blocked, myCoords: sharing.coords, onAccept: handleAccept, onReject: handleReject, onComplete: handleComplete, onCounter: handleCounter, onMessage: setChatBooking };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="worker-dashboard-3d mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-500">WorkerConnect</p>
            <h1 className="text-3xl font-extrabold text-lagoon-900">
              {profile?.name ? `Hello, ${profile.name.split(" ")[0]}` : "Worker dashboard"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {loading
                ? "Loading your requests…"
                : `${pending.length} new ${pending.length === 1 ? "request" : "requests"} · ${activeCount} active ${activeCount === 1 ? "job" : "jobs"}`}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold text-lagoon-800 shadow-lift">
            {presence.online ? "● Online" : "○ Offline"}
          </div>
        </header>

        {!loading && !loadError && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label="Dashboard summary">
            {[
              ["Total bookings", bookings.length, "▤"],
              ["Completed jobs", bookings.filter((b) => b.status === "completed").length, "✓"],
              ["Total earnings", money(bookings.filter((b) => b.status === "completed").reduce((sum, b) => sum + Number(b.agreedAmount ?? 0), 0)), "₹"],
              ["Active jobs", activeCount, "↗"],
              ["New requests", pending.length, "＋"],
            ].map(([label, value, icon]) => (
              <div key={label} className="surface flex min-h-24 items-center gap-3 p-3 sm:p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-lagoon-900 text-lg font-extrabold text-white">{icon}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted">{label}</p>
                  <p className="truncate font-display text-xl font-extrabold text-lagoon-900 sm:text-2xl">{value}</p>
                </div>
              </div>
            ))}
          </section>
        )}

        {loadError && (
          <div className="rounded-2xl border border-[#e5b9c3] bg-[#f7e4e8] p-4 text-sm text-bad">{loadError}</div>
        )}

        {loading && <div className="surface skeleton h-32" aria-hidden="true" />}

        {!loading && !loadError && bookings.length === 0 && (
          <div className="surface p-8 text-center">
            <EmptyArt className="mx-auto h-28 w-auto" />
            <h2 className="mt-3 text-xl font-bold">No requests yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-muted">
              When a customer books you, the request shows up here instantly. You don't need to refresh.
            </p>
          </div>
        )}

        {(pending.length > 0 || activeCount > 0) && (
          <section className="space-y-4" aria-label="Latest bookings">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-extrabold text-lagoon-900">Latest bookings & requests</h2>
                <p className="text-sm text-muted">New requests and active jobs are shown here first.</p>
              </div>
              <span className="rounded-full bg-gold-300/40 px-3 py-1 text-xs font-bold text-lagoon-900">{pending.length} waiting</span>
            </div>
            {[...pending, ...inProgress, ...accepted]
              .sort((a, b) => (toMillis(b.createdAt) || 0) - (toMillis(a.createdAt) || 0))
              .map((b) => (
                <RequestCard key={b.id} booking={b} busy={busyId === b.id} {...cardProps} />
              ))}
          </section>
        )}

        {directPaymentsToConfirm.length > 0 && (
          <section className="space-y-3" aria-label="Direct payments awaiting confirmation">
            <div>
              <h2 className="text-xl font-extrabold text-lagoon-900">Direct payments to confirm</h2>
              <p className="text-sm text-muted">Confirm only after the customer has paid you outside WorkerConnect.</p>
            </div>
            {directPaymentsToConfirm.map((booking) => (
              <DirectPaymentConfirmCard key={booking.id} booking={booking} busy={busyId === booking.id} onConfirmed={handleConfirmDirectPayment} />
            ))}
          </section>
        )}

        <PresenceCard presence={presence} blocked={blocked} />
        <SharingBanner sharing={sharing} activeCount={accepted.length} />

        <section aria-label="Platform fees">
          <FeesCard fees={fees} loading={feesLoading} error={feesError} />
        </section>

        {!loading && !loadError && <WorkerAnalytics bookings={bookings} />}

        <div className="grid gap-3 sm:grid-cols-2" aria-label="Dashboard details">
          <section className="surface overflow-hidden">
            <button
              type="button"
              onClick={() => setShowPastBookings((value) => !value)}
              aria-expanded={showPastBookings}
              className="dashboard-toggle flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
            >
              <span>
                <span className="block text-lg font-extrabold">▣ Past Bookings</span>
                <span className="mt-0.5 block text-xs text-muted">{history.length} previous {history.length === 1 ? "booking" : "bookings"}</span>
              </span>
              <span className="text-2xl" aria-hidden="true">{showPastBookings ? "−" : "+"}</span>
            </button>
            {showPastBookings && (
              <div className="space-y-3 p-4 sm:p-5">
                {history.length ? history.map((b) => (
                  <RequestCard key={b.id} booking={b} busy={false} {...cardProps} />
                )) : <p className="text-sm text-muted">Your past bookings will appear here after a job is completed or declined.</p>}
              </div>
            )}
          </section>
          <section className="surface overflow-hidden">
            <button
              type="button"
              onClick={() => setShowReviews((value) => !value)}
              aria-expanded={showReviews}
              className="dashboard-toggle flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
            >
              <span>
                <span className="block text-lg font-extrabold">★ Reviews</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {myStat ? `${myStat.avg.toFixed(1)} average · ${myStat.count} customer reviews` : "Customer feedback and ratings"}
                </span>
              </span>
              <span className="text-2xl" aria-hidden="true">{showReviews ? "−" : "+"}</span>
            </button>
            {showReviews && (
              <div className="p-4 sm:p-5">
                {myStat ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="font-display text-4xl font-extrabold text-lagoon-900">{myStat.avg.toFixed(1)}</p>
                      <div>
                        <Stars value={myStat.avg} size={20} />
                        <p className="text-sm text-muted">from {myStat.count} {myStat.count === 1 ? "review" : "reviews"}. Customers see this when they choose a worker.</p>
                      </div>
                    </div>
                    {myStat.reviews.some((r) => r.comment) && (
                      <ul className="mt-4 space-y-2">
                        {myStat.reviews.filter((r) => r.comment).map((r) => (
                          <li key={r.id} className="rounded-xl bg-paper p-3 text-sm">“{r.comment}”<span className="mt-0.5 block text-xs text-muted">{r.customerName || "Customer"} · {r.rating}★</span></li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted"><b className="text-ink">No reviews yet.</b> After you complete a job, the customer is asked to rate you out of 5 stars. Your average shows to every customer.</p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {chatBooking && (
        <ChatPopup booking={chatBooking} role="worker" onClose={() => setChatBooking(null)} />
      )}

      {completing && (
        <CompleteJobModal
          booking={completing}
          onClose={() => setCompleting(null)}
          onDone={() => {
            setCompleting(null);
            toast.success("Job completed. Location sharing stopped.");
          }}
        />
      )}
    </div>
  );
}

export default WorkerDashboard;
