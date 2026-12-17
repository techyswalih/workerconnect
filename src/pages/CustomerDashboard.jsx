import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaComments, FaHistory, FaSatelliteDish, FaUserCheck } from "react-icons/fa";

import Navbar from "../components/Navbar";
import { Cube3D, FloatingCubes, Stat3D } from "../components/Objects3D";
import WorkerExplorer from "../components/WorkerExplorer";
import BookingTracker from "../components/BookingTracker";
import PhoneBanner from "../components/PhoneBanner";
import ReviewModal from "../components/ReviewModal";
import ChatPopup from "../components/chat/ChatPopup";
import { useAuth } from "../context/AuthContext";
import { useWorkers } from "../hooks/useWorkers";
import { useCurrentPosition } from "../hooks/useCurrentPosition";
import { useBookWorker } from "../hooks/useBookWorker";
import { useRegion } from "../context/RegionContext";
import StatusBadge from "../components/StatusBadge";
import {
  ACTIVE_STATUSES,
  cancelBooking,
  listenCustomerBookings,
  markDirectPaymentSent,
} from "../services/bookingService";

function CustomerDashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const { money, schedule } = useRegion();
  const [params] = useSearchParams();

  const { workers, loading } = useWorkers();
  const location = useCurrentPosition();

  const [bookings, setBookings] = useState([]);
  const [dismissedId, setDismissedId] = useState(null);
  // Skipped review prompts are remembered on this device, so closing one means it stays closed.
  const skipKey = `wc:skippedReviews:${user?.uid || "anon"}`;
  const [skippedReviews, setSkippedReviewsState] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(skipKey) || "[]"));
    } catch {
      return new Set();
    }
  });
  const setSkippedReviews = (update) =>
    setSkippedReviewsState((prev) => {
      const next = typeof update === "function" ? update(prev) : update;
      try {
        localStorage.setItem(skipKey, JSON.stringify([...next]));
      } catch {
        /* storage unavailable: the skip just lasts for this visit */
      }
      return next;
    });
  const [routeInfo, setRouteInfo] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [rebook, setRebook] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [showBookingHistory, setShowBookingHistory] = useState(false);
  const [markingPaymentId, setMarkingPaymentId] = useState(null);
  const lastStatus = useRef({});

  /* Live bookings – unsubscribes on unmount (it used to leak). */
  useEffect(() => {
    if (!user) return;
    return listenCustomerBookings(user.uid, setBookings, (error) =>
      toast.error(
        error.code === "permission-denied"
          ? "Your bookings can't be read. Check the Firestore rules."
          : "Couldn't load your bookings. Check your connection."
      )
    );
  }, [user]);

  /* Tell the customer the moment a worker answers. */
  useEffect(() => {
    bookings.forEach((b) => {
      const before = lastStatus.current[b.id];
      if (before && before !== b.status) {
        if (b.status === "accepted") toast.success(`${b.workerName} accepted. They're on the way.`);
        if (b.status === "rejected") toast(`${b.workerName} can't take this job.`);
        if (b.status === "started") toast(`${b.workerName} has started the work.`);
        if (b.status === "completed") toast.success(`${b.workerName} marked the job as complete.`);
      }
      lastStatus.current[b.id] = b.status;
    });
  }, [bookings]);

  const active = bookings.find((b) => ACTIVE_STATUSES.includes(b.status)) || null;
  const latest = bookings[0] || null;
  const finished =
    !active && latest && latest.status !== "cancelled" && latest.id !== dismissedId ? latest : null;
  const tracked = active || finished;
  const bookingHistory = bookings.filter((booking) => !ACTIVE_STATUSES.includes(booking.status));

  // Only the MOST RECENT booking can ask for a review, and only while it is completed,
  // not yet reviewed and not skipped. Older unreviewed jobs never pop up again.
  const toReview =
    latest && latest.status === "completed" && !latest.reviewed && !skippedReviews.has(latest.id)
      ? latest
      : null;

  const { book, busyId } = useBookWorker({
    customerLocation: location.position,
    hasActiveBooking: !!active,
  });

  const handleCancel = async (reason) => {
    if (!active) return;
    setCancelling(true);
    try {
      await cancelBooking(active.id, reason);
      toast.success("Request cancelled.");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't cancel the request. Try again.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      {!active && (
        <section className="relative mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6" aria-label="Dashboard overview">
          <div className="panel-3d relative overflow-hidden p-6 sm:p-8">
            <FloatingCubes />
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">Customer command centre</p>
                <h1 className="text-3d mt-2 text-3xl font-extrabold sm:text-4xl">
                  {profile?.name ? `Welcome, ${profile.name.split(" ")[0]}.` : "Welcome back."}
                </h1>
                <p className="mt-3 max-w-xl text-on-surface-variant">
                  Pick a worker below and send a request. Your live map appears here the moment you book.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <Stat3D icon={FaSatelliteDish} label="Workers online" value={loading ? "…" : workers.length} />
                  <Stat3D icon={FaHistory} label="Bookings" value={bookings.length} tone="violet" />
                  <Stat3D icon={FaUserCheck} label="Completed" value={bookings.filter((b) => b.status === "completed").length} tone="green" />
                </div>
              </div>
              <div className="hidden justify-center lg:flex">
                <div className="float-y py-6"><Cube3D size={150} duration={18} /></div>
              </div>
            </div>
          </div>
        </section>
      )}
      <WorkerExplorer
        workers={workers}
        loading={loading}
        customerLocation={location.position}
        location={location}
        booking={active}
        onRouteInfo={setRouteInfo}
        onBook={book}
        busyId={busyId}
        locked={!!active}
        showMap={!!active}
        rebook={rebook}
        initialQuery={params.get("q") || ""}
        tracker={
          <>
            {profile && !profile.phone && <PhoneBanner uid={user.uid} onSaved={refreshProfile} />}
            {tracked && (
            <BookingTracker
              booking={tracked}
              routeInfo={active ? routeInfo : null}
              busy={cancelling}
              onCancel={handleCancel}
              onDismiss={() => setDismissedId(tracked.id)}
              onMessage={() => setChatOpen(true)}
              onRebook={(b) => {
                const w = workers.find((x) => x.id === b.workerId);
                if (!w) return toast(`${b.workerName} isn't online right now. Pick another worker below.`);
                setDismissedId(b.id);
                setRebook({ worker: w });
              }}
              onRate={() =>
                setSkippedReviews((s) => {
                  const next = new Set(s);
                  next.delete(tracked.id);
                  return next;
                })
              }
            />
            )}
          </>
        }
      />

      <section className="mx-auto mt-5 w-full max-w-6xl px-4 sm:px-6" aria-label="Customer booking history">
        <div className="surface overflow-hidden">
          <button
            type="button"
            onClick={() => setShowBookingHistory((value) => !value)}
            aria-expanded={showBookingHistory}
            className="dashboard-toggle flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
          >
            <span>
              <span className="block text-lg font-extrabold">My Bookings & Past Bookings</span>
              <span className="mt-0.5 block text-xs text-muted">{bookings.length} total · {bookingHistory.length} previous</span>
            </span>
            <span className="text-2xl" aria-hidden="true">{showBookingHistory ? "−" : "+"}</span>
          </button>
          {showBookingHistory && (
            <div className="space-y-3 p-4 sm:p-5">
              {bookings.length ? bookings.map((booking) => (
                <article key={booking.id} className="rounded-xl border border-line bg-white p-4 shadow-lift">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">{booking.workerName || "Worker"}</p>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{booking.workDescription || "Service booking"}</p>
                  <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                    <p><b>Agreed amount:</b> {money(booking.agreedAmount ?? booking.offeredAmount ?? 0)}</p>
                    <p><b>Appointment:</b> {schedule(booking)}</p>
                    <p><b>Payment:</b> {booking.directPaymentStatus === "paid" ? "Confirmed by both sides" : booking.customerMarkedPaid ? "Awaiting worker confirmation" : booking.status === "completed" ? "Pay worker directly" : "Not due yet"}</p>
                  </div>
                  {booking.status === "completed" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {booking.directPaymentStatus === "paid" ? (
                        <span className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-900">Direct payment confirmed</span>
                      ) : booking.customerMarkedPaid ? (
                        <span className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">Awaiting worker confirmation</span>
                      ) : (
                        <button type="button" disabled={markingPaymentId === booking.id} onClick={async () => {
                          setMarkingPaymentId(booking.id);
                          try { await markDirectPaymentSent(booking.id); toast.success("Payment marked as sent. The worker will confirm receipt."); }
                          catch (error) { console.error(error); toast.error("Couldn't update payment status. Please try again."); }
                          finally { setMarkingPaymentId(null); }
                        }} className="btn btn-ok btn-sm">{markingPaymentId === booking.id ? "Updating…" : "I paid the worker directly"}</button>
                      )}
                      <button type="button" onClick={() => {
                        const worker = workers.find((item) => item.id === booking.workerId);
                        if (!worker) return toast("This worker is not currently listed. You can choose another worker above.");
                        setRebook({ worker });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }} className="btn btn-primary btn-sm">Book again</button>
                    </div>
                  )}
                </article>
              )) : <p className="text-sm text-muted">Your bookings will appear here after you request a service.</p>}
            </div>
          )}
        </div>
      </section>

      {active && ["accepted", "started"].includes(active.status) && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label={`Message ${active.workerName || "worker"}`}
          title="Message worker"
          className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#00F0FF] text-xl text-black shadow-xl transition hover:bg-[#67E8F9] focus:outline-none focus:ring-4 focus:ring-[#00F0FF]/40"
        >
          <FaComments />
        </button>
      )}
      {chatOpen && active && <ChatPopup booking={active} role="customer" onClose={() => setChatOpen(false)} />}

      {toReview && (
        <ReviewModal
          booking={toReview}
          onClose={() => setSkippedReviews((s) => new Set(s).add(toReview.id))}
        />
      )}
    </div>
  );
}

export default CustomerDashboard;
