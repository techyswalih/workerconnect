import { useEffect, useMemo, useState } from "react";
import { FaCamera, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt, FaSearch, FaTimes } from "react-icons/fa";

import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import Stars, { RatingSummary } from "../components/StarRating";
import { useRatings } from "../hooks/useRatings";
import { useNow } from "../hooks/useNow";
import AdminFees from "../components/AdminFees";
import AdminVerifications from "../components/AdminVerifications";
import { useAllVerifications } from "../hooks/useVerification";
import { useAllFees } from "../hooks/useFees";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { isOnline } from "../utils/presence";
import { Spinner } from "../components/Loader";
import { loadAdminData, loadBookingPhotos } from "../services/adminService";
import { getTrade } from "../utils/professions";
import { toMillis } from "../utils/time";

const fmt = (ts, dateTime) => {
  const ms = toMillis(ts);
  return ms ? dateTime(ms) : "–";
};

const has = (q, ...values) => !q || values.some((v) => String(v || "").toLowerCase().includes(q));

function Contact({ label, name, phone, email }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-bold text-muted">{label}</p>
      <p className="truncate font-bold">{name || "–"}</p>
      {phone && (
        <a href={`tel:${phone}`} className="flex items-center gap-1.5 text-sm text-lagoon-700 hover:underline">
          <FaPhoneAlt aria-hidden="true" className="text-xs" /> {phone}
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className="flex items-center gap-1.5 truncate text-sm text-lagoon-700 hover:underline">
          <FaEnvelope aria-hidden="true" className="text-xs" /> {email}
        </a>
      )}
    </div>
  );
}

function Photos({ bookingId, onOpen }) {
  const [photos, setPhotos] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    loadBookingPhotos(bookingId)
      .then((p) => alive && setPhotos(p))
      .catch((e) => {
        console.error(e);
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [bookingId]);

  if (error) return <p className="mt-3 text-sm font-semibold text-bad">Couldn't load the photos.</p>;
  if (!photos)
    return (
      <p className="mt-3 flex items-center gap-2 text-sm text-muted">
        <Spinner /> Loading photos…
      </p>
    );
  if (photos.length === 0) return <p className="mt-3 text-sm text-muted">No photos were uploaded.</p>;

  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {photos.map((p, i) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onOpen(p.dataUrl)}
          aria-label={`Open photo ${i + 1} full size`}
          className="overflow-hidden rounded-xl bg-lagoon-50"
        >
          <img src={p.dataUrl} alt={`Job photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
        </button>
      ))}
    </div>
  );
}

function BookingCard({ booking: b, customer, worker, review, onOpenPhoto }) {
  const { money, dateTime } = useRegion();
  const [showPhotos, setShowPhotos] = useState(false);

  return (
    <article className="surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge status={b.status} />
          <span className="text-sm text-muted">{b.workerProfession || "Worker"}</span>
        </div>
        <p className="text-sm text-muted">Requested {fmt(b.createdAt, dateTime)}</p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Contact
          label="Customer"
          name={b.customerName}
          phone={b.customerPhone || customer?.phone}
          email={customer?.email}
        />
        <Contact
          label="Worker"
          name={b.workerName}
          phone={b.workerPhone || worker?.phone}
          email={worker?.email}
        />
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-sm">
        <div>
          <dt className="inline text-muted">Rate: </dt>
          <dd className="inline font-bold">{b.workerCharge != null ? `${money(b.workerCharge)}/day` : "–"}</dd>
        </div>
        {b.completedAt && (
          <div>
            <dt className="inline text-muted">Completed: </dt>
            <dd className="inline font-bold">{fmt(b.completedAt, dateTime)}</dd>
          </div>
        )}
        {b.customerLat != null && (
          <div>
            <dt className="inline text-muted">Job location: </dt>
            <dd className="inline">
              <a
                href={`https://www.google.com/maps?q=${b.customerLat},${b.customerLng}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-lagoon-700 hover:underline"
              >
                Open in Maps
              </a>
            </dd>
          </div>
        )}
      </dl>

      {review && (
        <div className="mt-4 rounded-xl bg-paper p-3 text-sm">
          <div className="flex items-center gap-2">
            <Stars value={review.rating} size={15} />
            <b>{review.rating}/5</b>
            <span className="text-muted">customer review</span>
          </div>
          <p className="mt-1">{review.comment ? `“${review.comment}”` : "Rated without a comment."}</p>
        </div>
      )}

      {b.status === "completed" && (
        <>
          <button onClick={() => setShowPhotos((v) => !v)} className="btn btn-soft btn-sm mt-4">
            <FaCamera aria-hidden="true" /> {showPhotos ? "Hide photos" : `View photos (${b.photoCount || 0})`}
          </button>
          {showPhotos && <Photos bookingId={b.id} onOpen={onOpenPhoto} />}
        </>
      )}
    </article>
  );
}

/** Owner's view: every review of one worker, with the customer's full name. */
function WorkerReviews({ stat, bookingsById }) {
  const { dateTime } = useRegion();
  const [open, setOpen] = useState(false);
  if (!stat?.count) return null;

  return (
    <div className="mt-3">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn btn-sm btn-soft">
        {open ? "Hide reviews" : `Show all ${stat.count} ${stat.count === 1 ? "review" : "reviews"}`}
      </button>

      {open && (
        <ul className="mt-3 space-y-2">
          {stat.reviews.map((r, i) => (
            <li key={r.id} className="stagger-in rounded-xl bg-paper p-3 text-sm" style={{ "--i": Math.min(i, 8) }}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Stars value={r.rating} size={14} />
                  <b>{r.rating}/5</b>
                </span>
                <span className="text-xs text-muted">{fmt(r.createdAt, dateTime)}</span>
              </div>
              <p className="mt-1">{r.comment ? `“${r.comment}”` : "Rated without a comment."}</p>
              <p className="mt-1 text-xs text-muted">
                by {bookingsById[r.bookingId]?.customerName || r.customerName || "Customer"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const TABS = ["Bookings", "Workers", "Customers", "Verification", "Fees"];

function AdminDashboard() {
  const { money, dateTime } = useRegion();
  const [data, setData] = useState(null);
  const { stats: ratingStats } = useRatings();
  const { user } = useAuth();
  const feeData = useAllFees();
  const verifData = useAllVerifications();
  const now = useNow(30000);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Bookings");
  const [search, setSearch] = useState("");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    loadAdminData()
      .then(setData)
      .catch((err) => {
        console.error(err);
        setError(
          err.code === "permission-denied"
            ? "The database refused access. Publish the latest firestore.rules, and check that your account has a document in the “admins” collection."
            : "Couldn't load the data. Check your connection and refresh."
        );
      });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const view = useMemo(() => {
    if (!data) return null;
    const q = search.trim().toLowerCase();

    const usersById = Object.fromEntries(data.users.map((u) => [u.id, u]));
    const bookingsById = Object.fromEntries(data.bookings.map((b) => [b.id, b]));
    const reviewByBooking = Object.fromEntries(
      Object.values(ratingStats).flatMap((s) => s.reviews).map((r) => [r.bookingId || r.id, r])
    );
    const workersByUid = Object.fromEntries(data.workers.map((w) => [w.uid, w]));

    const jobsOf = (key, id) => data.bookings.filter((b) => b[key] === id);

    const customers = data.users
      .filter((u) => u.role !== "worker")
      .map((u) => ({ ...u, jobs: jobsOf("customerId", u.id) }));

    const workers = data.workers.map((w) => ({ ...w, jobs: jobsOf("workerUid", w.uid) }));

    return {
      counts: {
        workers: workers.length,
        customers: customers.length,
        bookings: data.bookings.length,
        completed: data.bookings.filter((b) => b.status === "completed").length,
      },
      bookings: data.bookings.filter((b) =>
        has(q, b.customerName, b.workerName, b.workerProfession, b.status, b.customerPhone, b.workerPhone)
      ),
      workers: workers.filter((w) => has(q, w.name, w.profession, w.phone, w.email, w.location)),
      customers: customers.filter((c) => has(q, c.name, c.phone, c.email)),
      usersById,
      bookingsById,
      reviewByBooking,
      workersByUid,
    };
  }, [data, search, ratingStats]);

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <header>
          <h1 className="text-3xl font-extrabold text-lagoon-900">Owner dashboard</h1>
          <p className="mt-1 text-muted">
            {view
              ? `${view.counts.workers} workers · ${view.counts.customers} customers · ${view.counts.bookings} bookings · ${view.counts.completed} completed`
              : "Loading everything…"}
          </p>
        </header>

        {error && <p role="alert" className="rounded-2xl bg-[#f7e4e8] p-4 text-sm font-semibold text-bad">{error}</p>}
        {!data && !error && (
          <p className="flex items-center gap-2 font-semibold text-lagoon-700">
            <Spinner /> Loading…
          </p>
        )}

        {view && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-1 rounded-2xl bg-white p-1 ring-1 ring-line" role="tablist">
                {TABS.map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                      tab === t ? "bg-lagoon-700 text-white" : "text-muted hover:text-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-72">
                <FaSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${tab.toLowerCase()}`}
                  aria-label={`Search ${tab.toLowerCase()}`}
                  className="field pl-10"
                />
              </div>
            </div>

            {tab === "Bookings" && (
              <section className="space-y-3">
                {view.bookings.length === 0 && <p className="surface p-6 text-center text-muted">No bookings found.</p>}
                {view.bookings.map((b) => (
                  <BookingCard
                    key={b.id}
                    booking={b}
                    customer={view.usersById[b.customerId]}
                    worker={view.workersByUid[b.workerUid]}
                    review={view.reviewByBooking[b.id]}
                    onOpenPhoto={setLightbox}
                  />
                ))}
              </section>
            )}

            {tab === "Workers" && (
              <section className="grid gap-3 sm:grid-cols-2">
                {view.workers.length === 0 && <p className="surface p-6 text-center text-muted sm:col-span-2">No workers found.</p>}
                {view.workers.map((w) => (
                  <article key={w.id} className="surface p-4 sm:p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={w.name} photo={w.photo} profession={w.profession} size={48} />
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold">{w.name}</h3>
                        <p className="text-sm text-muted">
                          {getTrade(w.profession).id}
                          {w.experience ? ` · ${w.experience} yrs` : ""} · {money(w.charge)}/day
                        </p>
                        <p className="mt-0.5">
                          <RatingSummary stat={ratingStats[w.uid]} />
                        </p>
                        <p
                          className={`mt-1 inline-flex items-center gap-1.5 text-xs font-bold ${
                            isOnline(w, now) ? "text-ok" : "text-muted"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${isOnline(w, now) ? "bg-ok" : "bg-[#9aa1ac]"}`}
                            aria-hidden="true"
                          />
                          {isOnline(w, now) ? "Online now" : "Offline"}
                        </p>
                        {w.verified && <p className="mt-1 text-xs font-bold text-lagoon-700">ID verified</p>}
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-sm">
                      {w.phone && (
                        <a href={`tel:${w.phone}`} className="flex items-center gap-2 text-lagoon-700 hover:underline">
                          <FaPhoneAlt aria-hidden="true" className="text-xs" /> {w.phone}
                        </a>
                      )}
                      {w.email && (
                        <a href={`mailto:${w.email}`} className="flex items-center gap-2 truncate text-lagoon-700 hover:underline">
                          <FaEnvelope aria-hidden="true" className="text-xs" /> {w.email}
                        </a>
                      )}
                      {w.location && (
                        <p className="flex items-start gap-2 text-muted">
                          <FaMapMarkerAlt aria-hidden="true" className="mt-1 shrink-0 text-xs" /> {w.location}
                        </p>
                      )}
                    </div>
                    <WorkerReviews stat={ratingStats[w.uid]} bookingsById={view.bookingsById} />
                    <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                      Registered {fmt(w.createdAt, dateTime)} · <b className="text-ink">{w.jobs.length}</b> jobs ·{" "}
                      <b className="text-ink">{w.jobs.filter((j) => j.status === "completed").length}</b> completed
                    </p>
                  </article>
                ))}
              </section>
            )}

            {tab === "Customers" && (
              <section className="grid gap-3 sm:grid-cols-2">
                {view.customers.length === 0 && <p className="surface p-6 text-center text-muted sm:col-span-2">No customers found.</p>}
                {view.customers.map((c) => (
                  <article key={c.id} className="surface p-4 sm:p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} profession="Other" size={48} />
                      <h3 className="min-w-0 truncate text-lg font-bold">{c.name || "Customer"}</h3>
                    </div>
                    <div className="mt-3 space-y-1 text-sm">
                      {c.phone && (
                        <a href={`tel:${c.phone}`} className="flex items-center gap-2 text-lagoon-700 hover:underline">
                          <FaPhoneAlt aria-hidden="true" className="text-xs" /> {c.phone}
                        </a>
                      )}
                      {c.email && (
                        <a href={`mailto:${c.email}`} className="flex items-center gap-2 truncate text-lagoon-700 hover:underline">
                          <FaEnvelope aria-hidden="true" className="text-xs" /> {c.email}
                        </a>
                      )}
                    </div>
                    <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                      Joined {fmt(c.createdAt, dateTime)} · <b className="text-ink">{c.jobs.length}</b> bookings ·{" "}
                      <b className="text-ink">{c.jobs.filter((j) => j.status === "completed").length}</b> completed
                    </p>
                  </article>
                ))}
              </section>
            )}

            {tab === "Verification" && (
              <AdminVerifications
                verifications={verifData.items}
                loading={verifData.loading}
                error={verifData.error}
                workers={data.workers}
                adminUid={user.uid}
                search={search}
                onOpenPhoto={setLightbox}
              />
            )}

            {tab === "Fees" && (
              <AdminFees
                fees={feeData.fees}
                loading={feeData.loading}
                error={feeData.error}
                search={search}
                adminUid={user.uid}
              />
            )}
          </>
        )}
      </main>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-4"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo"
        >
          <button
            onClick={() => setLightbox(null)}
            aria-label="Close photo"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-ink"
          >
            <FaTimes />
          </button>
          <img src={lightbox} alt="Job photo, full size" className="max-h-[90dvh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
