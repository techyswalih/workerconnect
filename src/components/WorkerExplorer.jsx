import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaCrosshairs, FaSearch } from "react-icons/fa";

import WorkerMap from "./WorkerMap";
import ErrorBoundary from "./ErrorBoundary";
import ReviewsPanel from "./ReviewsPanel";
import EmptyArt from "./EmptyArt";
import { useRatings } from "../hooks/useRatings";
import { useFavorites } from "../hooks/useFavorites";
import { useRegion } from "../context/RegionContext";
import WorkerCard from "./WorkerCard";
import WorkerPopup from "./WorkerPopup";
import { Spinner } from "./Loader";
import { calculateDistance } from "../utils/distance";
import { SECTORS, TRADES } from "../utils/professions";

function LocationStatus({ status, error, retry }) {
  if (status === "ready") {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" /> Showing workers near you
      </p>
    );
  }
  if (status === "locating") {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <Spinner /> Finding your location…
      </p>
    );
  }
  return (
    <div className="rounded-xl border border-[#e5b9c3] bg-[#f7e4e8] p-3 text-sm">
      <p className="text-bad">{error}</p>
      <button onClick={retry} className="btn btn-sm btn-outline mt-2">
        <FaCrosshairs aria-hidden="true" /> Try again
      </button>
    </div>
  );
}

/**
 * Map + searchable worker list, shared by the public /workers page
 * and the customer dashboard.
 *
 * `tracker` is an optional node (the BookingTracker) shown above the list.
 */
function WorkerExplorer({
  workers,
  loading,
  customerLocation,
  location,
  booking = null,
  tracker = null,
  onBook,
  busyId,
  locked = false,
  initialQuery = "",
  onRouteInfo,
  rebook = null,
  showMap = true,
}) {
  const { region, money, local, toStored, today, example } = useRegion();
  const { ids: favoriteIds, toggle: toggleFavorite } = useFavorites();
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [maxRate, setMaxRate] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [lastRebook, setLastRebook] = useState(null);
  const [query, setQuery] = useState(initialQuery);
  const [trade, setTrade] = useState("All");
  const [sector, setSector] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [sort, setSort] = useState("recommended"); // recommended | nearest | rating
  const [reviewsFor, setReviewsFor] = useState(null); // worker id whose reviews are open
  const [roadRoute, setRoadRoute] = useState(null); // road distance to the picked worker
  const [bargainWorker, setBargainWorker] = useState(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("");
  const todayLocal = today();
  const [scheduledDate, setScheduledDate] = useState(todayLocal);
  const [scheduledTime, setScheduledTime] = useState("");
  const [sendingOffer, setSendingOffer] = useState(false);
  const { stats } = useRatings();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();

    return workers
      .filter((w) => {
        const matchesTrade =
          trade === "All" || String(w.profession || "").toLowerCase().includes(trade.toLowerCase());
        const matchesQuery =
          !q ||
          [w.name, w.profession, w.location].some((v) => String(v || "").toLowerCase().includes(q));
        const matchesRate = !(Number(maxRate) > 0) || local(w.charge) <= Number(maxRate);
        const matchesRating = !minRating || (stats[w.uid]?.avg ?? 0) >= minRating;
        const matchesFavorite = !favoritesOnly || favoriteIds.has(w.id);
        return matchesTrade && matchesQuery && matchesRate && matchesRating && matchesFavorite && (!verifiedOnly || w.verified === true);
      })
      .map((w) => ({
        worker: w,
        km: customerLocation
          ? calculateDistance(customerLocation.lat, customerLocation.lng, Number(w.lat), Number(w.lng))
          : null,
      }))
      .sort((a, b) => {
        if (sort === "recommended") {
          const score = (row) => {
            const rating = (stats[row.worker.uid]?.avg ?? 0) / 5;
            const verified = row.worker.verified === true ? 1 : 0;
            const proximity = row.km == null ? 0 : 1 / (1 + row.km / 10);
            return rating * 2 + verified * 1.25 + proximity;
          };
          const difference = score(b) - score(a);
          if (Math.abs(difference) > 0.001) return difference;
        }
        if (sort === "price") {
          const diff = Number(a.worker.charge) - Number(b.worker.charge);
          if (diff) return diff;
        }
        if (sort === "rating") {
          const ra = stats[a.worker.uid]?.avg ?? -1;
          const rb = stats[b.worker.uid]?.avg ?? -1;
          if (ra !== rb) return rb - ra;
          const ca = stats[a.worker.uid]?.count ?? 0;
          const cb = stats[b.worker.uid]?.count ?? 0;
          if (ca !== cb) return cb - ca;
        }
        return a.km != null && b.km != null
          ? a.km - b.km
          : String(a.worker.name).localeCompare(String(b.worker.name));
      });
  }, [workers, query, trade, customerLocation, sort, stats, verifiedOnly, maxRate, minRating, favoritesOnly, favoriteIds, local]);

  const selectedRow = rows.find((r) => r.worker.id === selected?.id);
  const selectedWorker = selected ? workers.find((w) => w.id === selected.id) : null;
  const roadKm = roadRoute && roadRoute.workerId === selected?.id ? roadRoute.distanceKm : null;
  const roadMin = roadKm != null ? roadRoute.durationMin : null;
  const selectedKm =
    roadKm ??
    selectedRow?.km ??
    (selectedWorker && customerLocation
      ? calculateDistance(customerLocation.lat, customerLocation.lng, Number(selectedWorker.lat), Number(selectedWorker.lng))
      : null);

  const handleBook = (worker) => {
    if (!worker) return;
    setBargainWorker(worker);
    setOfferAmount("");
    setWorkDescription("");
    setEstimatedHours("");
    setScheduledDate(todayLocal);
    setScheduledTime("");
    setPaymentMethod("Cash");
  };

  // "Book again": the dashboard hands over a worker and the booking sheet opens for them.
  if (rebook && rebook !== lastRebook) {
    setLastRebook(rebook);
    handleBook(rebook.worker);
  }

  const submitOffer = async (event) => {
    event.preventDefault();
    const amount = toStored(Number(offerAmount)); // typed in the local currency, saved in the base currency
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) return;
    setSendingOffer(true);
    try {
      const ok = await onBook?.(bargainWorker, amount, workDescription, Number(estimatedHours), scheduledDate, scheduledTime, paymentMethod);
      if (ok) {
        setSelected(null);
        setReviewsFor(null);
        setBargainWorker(null);
      }
    } finally {
      setSendingOffer(false);
    }
  };

  const offerStored = Number(offerAmount) > 0 ? toStored(Number(offerAmount)) : 0;
  const suggested =
    bargainWorker && Number(estimatedHours) > 0
      ? (Number(bargainWorker.charge) * Number(estimatedHours)) / region.dayHours
      : 0;

  const reviewsWorker = reviewsFor ? workers.find((w) => w.id === reviewsFor) : null;

  const clearFilters = () => {
    setQuery("");
    setTrade("All");
    setMaxRate("");
    setMinRating(0);
    setFavoritesOnly(false);
  };

  return (
    <div className={showMap ? "grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(380px,440px)_1fr]" : "mx-auto w-full max-w-7xl"}>
      {/* ------------------------------ list ------------------------------ */}
      <section className={showMap ? "order-2 flex min-h-0 flex-col bg-paper lg:order-1 lg:border-r lg:border-line" : "flex flex-col"}>
        <div className={showMap ? "space-y-4 p-4 lg:flex-1 lg:overflow-y-auto" : "space-y-4 p-4 sm:p-6"}>
          <LocationStatus {...location} />

          {tracker}

          <div className="relative">
            <FaSearch className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, trade or area"
              aria-label="Search workers"
              className="field pl-10"
            />
          </div>

          <div className="grid grid-cols-4 gap-1 rounded-xl bg-paper p-1" role="group" aria-label="Filter by division">
            {[{ id: "all", label: "All" }, ...SECTORS.map((x) => ({ id: x.id, label: x.label.replace(" & Local Services", "").replace(" & Moving", "").replace("Skilled Workers", "Skilled") }))].map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={sector === x.id}
                onClick={() => { setSector(x.id); setTrade("All"); }}
                className={`rounded-lg px-2 py-2 text-xs font-bold transition-colors ${sector === x.id ? "bg-lagoon-700 text-white" : "text-muted hover:text-ink"}`}
              >
                {x.label}
              </button>
            ))}
          </div>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by trade">
            {["All", ...TRADES.filter((t) => sector === "all" || t.sector === sector).map((t) => t.id)].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrade(t)}
                aria-pressed={trade === t}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  trade === t
                    ? "border-lagoon-700 bg-lagoon-700 text-white"
                    : "border-line bg-white text-ink hover:border-lagoon-500"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-[#1a1613]"
            />
            Show only ID-verified workers
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="max-rate" className="block text-xs font-bold text-muted">Max daily rate ({region.symbol})</label>
              <input id="max-rate" type="number" min="0" step="any" inputMode="decimal" value={maxRate} onChange={(e) => setMaxRate(e.target.value)} placeholder={`e.g. ${example(800)}`} className="field mt-1" />
            </div>
            <div>
              <label htmlFor="min-rating" className="block text-xs font-bold text-muted">Minimum rating</label>
              <select id="min-rating" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="field mt-1">
                <option value={0}>Any</option>
                <option value={3}>3★ and up</option>
                <option value={4}>4★ and up</option>
                <option value={4.5}>4.5★ and up</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={favoritesOnly} onChange={(e) => setFavoritesOnly(e.target.checked)} className="h-4 w-4 accent-[#1a1613]" />
            Favourites only ({favoriteIds.size})
          </label>

          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              {loading ? "Looking for workers…" : `${rows.length} ${rows.length === 1 ? "worker" : "workers"} online`}
            </h2>

            <div className="flex gap-1 rounded-xl bg-white p-1 ring-1 ring-line" role="group" aria-label="Sort workers">
              {[
                ["recommended", "Recommended"],
                ["nearest", "Nearest"],
                ["rating", "Top rated"],
                ["price", "Lowest price"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSort(value)}
                  aria-pressed={sort === value}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    sort === value ? "bg-plum-700 text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="space-y-3" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="surface skeleton h-[150px]" />
              ))}
            </div>
          )}

          {!loading && workers.length === 0 && (
            <div className="surface p-6 text-center">
              <EmptyArt className="mx-auto h-24 w-auto" />
              <p className="mt-2 font-bold">No workers are online right now.</p>
              <p className="mt-1 text-sm text-muted">Workers appear here while they are online. Try again in a few minutes.</p>
              <Link to="/worker-register" className="btn btn-gold btn-sm mt-4">
                Join as a worker
              </Link>
            </div>
          )}

          {!loading && workers.length > 0 && rows.length === 0 && (
            <div className="surface p-6 text-center">
              <EmptyArt className="mx-auto h-24 w-auto" />
              <p className="mt-2 font-bold">No one matches that search.</p>
              <p className="mt-1 text-sm text-muted">Try another trade, or clear the filters.</p>
              <button onClick={clearFilters} className="btn btn-soft btn-sm mt-4">
                Clear filters
              </button>
            </div>
          )}

          <div className={showMap ? "space-y-3 pb-4" : "grid gap-4 pb-4 sm:grid-cols-2 xl:grid-cols-3"}>
            {rows.map(({ worker, km }, i) => (
              <div key={worker.id} className="stagger-in" style={{ "--i": Math.min(i, 8) }}>
              <WorkerCard
                worker={worker}
                distanceKm={km}
                stat={stats[worker.uid]}
                selected={selected?.id === worker.id}
                onSelect={setSelected}
                onShowReviews={(w) => setReviewsFor(w.id)}
                onBook={handleBook}
                busy={busyId === worker.id}
                locked={locked}
                favorite={favoriteIds.has(worker.id)}
                onToggleFavorite={toggleFavorite}
              />
              </div>
            ))}
          </div>
        </div>
      </section>

      {showMap && (
      <section className="relative order-1 h-[55vh] min-h-[340px] lg:order-2 lg:h-auto">
        <ErrorBoundary
          fallback={(error) => (
            <div className="grid h-full place-items-center bg-lagoon-50 p-6 text-center">
              <div className="max-w-sm space-y-3">
                <p className="font-display text-xl font-bold">The map hit a problem</p>
                <p className="text-sm text-muted">
                  Your booking is safe, and the live card on the left keeps updating.
                </p>
                <code className="block break-words rounded-lg bg-white p-2 text-xs text-bad">
                  {String(error?.message || error)}
                </code>
                <button onClick={() => window.location.reload()} className="btn btn-primary btn-sm">
                  Reload page
                </button>
              </div>
            </div>
          )}
        >
          <WorkerMap
            workers={workers}
            customerLocation={customerLocation}
            booking={booking}
            selectedWorkerId={selected?.id}
            onWorkerClick={setSelected}
            onRouteInfo={onRouteInfo}
            onBrowseRoute={setRoadRoute}
          />
        </ErrorBoundary>

        <WorkerPopup
          worker={selectedWorker}
          distanceKm={selectedKm}
          etaMin={roadMin}
          stat={stats[selectedWorker?.uid]}
          onShowReviews={(w) => setReviewsFor(w.id)}
          onClose={() => setSelected(null)}
          onBook={handleBook}
          busy={busyId === selectedWorker?.id}
          locked={locked}
        />
      </section>
      )}

      {reviewsWorker && (
        <ReviewsPanel
          worker={reviewsWorker}
          stat={stats[reviewsWorker.uid]}
          onClose={() => setReviewsFor(null)}
          onBook={handleBook}
          busy={busyId === reviewsWorker.id}
          locked={locked}
        />
      )}

      {bargainWorker && (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/60 p-0 sm:place-items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && !sendingOffer && setBargainWorker(null)}>
          <form onSubmit={submitOffer} className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-lagoon-700">Make an offer</p>
                <h2 className="mt-1 text-2xl font-extrabold text-lagoon-900">Book {bargainWorker.name}</h2>
                <p className="mt-1 text-sm text-muted">Typical fee: {money(bargainWorker.charge)}/day. The worker can accept or suggest another price.</p>
              </div>
              <button type="button" onClick={() => setBargainWorker(null)} disabled={sendingOffer} className="btn btn-outline btn-sm">Close</button>
            </div>
            <label htmlFor="customer-work" className="mt-5 block text-sm font-bold">Work description</label>
            <textarea id="customer-work" required maxLength={1000} value={workDescription} onChange={(e) => setWorkDescription(e.target.value)} className="field mt-2" rows={3} placeholder="Describe the work you need done" />
            <label htmlFor="customer-hours" className="mt-4 block text-sm font-bold">Estimated working hours</label>
            <input id="customer-hours" type="number" min="0.5" max="500" step="0.5" required value={estimatedHours} onChange={(e) => setEstimatedHours(e.target.value)} className="field mt-2" placeholder="e.g. 6" />
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-date" className="block text-sm font-bold">Preferred appointment date</label>
                <input id="customer-date" type="date" min={todayLocal} required value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className="field mt-2" />
              </div>
              <div>
                <label htmlFor="customer-time" className="block text-sm font-bold">Preferred time</label>
                <input id="customer-time" type="time" required value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="field mt-2" />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">This is your requested time. The appointment is confirmed only when the worker accepts.</p>
            <label htmlFor="customer-offer" className="mt-4 block text-sm font-bold">Your price offer ({region.symbol} {region.currency})</label>
            <input id="customer-offer" type="number" min="0.01" step="any" inputMode="decimal" required value={offerAmount} onChange={(e) => setOfferAmount(e.target.value)} className="field mt-2 text-lg font-bold" placeholder="Enter your amount" />
            {suggested > 0 && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                Suggested for {estimatedHours} h: <b className="text-ink">{money(suggested)}</b>
                <button type="button" onClick={() => setOfferAmount(String(Math.round(local(suggested) * 100) / 100))} className="btn btn-soft btn-sm">Use suggested</button>
              </p>
            )}
            <p className="mt-2 text-xs text-muted">This is your proposed payment for the job. It is not final until both sides agree.</p>

            {offerStored > 0 && (
              <dl className="mt-3 space-y-1 rounded-xl bg-paper p-3 text-sm" aria-label="Fare estimate">
                <div className="flex justify-between"><dt className="text-muted">Your offer</dt><dd className="font-bold">{money(offerStored)}</dd></div>
                {region.tax.rate > 0 && (
                  <div className="flex justify-between"><dt className="text-muted">Estimated {region.tax.name} ({Math.round(region.tax.rate * 100)}%)</dt><dd>{money(offerStored * region.tax.rate)}</dd></div>
                )}
                <div className="flex justify-between border-t border-line pt-1 font-extrabold"><dt>Estimated total</dt><dd>{money(offerStored * (1 + region.tax.rate))}</dd></div>
                {suggested > 0 && (
                  <p className="pt-1 text-xs text-muted">
                    {offerStored < suggested * 0.8 ? "Lower than this worker's usual rate, so they may counter." : offerStored > suggested * 1.25 ? "Higher than this worker's usual rate." : "Close to this worker's usual rate."}
                  </p>
                )}
                <p className="pt-1 text-xs text-muted">Tax is an estimate and varies by service. You agree the final price with the worker and pay them directly.</p>
              </dl>
            )}

            <label htmlFor="payment-method" className="mt-4 block text-sm font-bold">How will you pay the worker directly?</label>
            <select id="payment-method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="field mt-2">
              {["Cash", region.payment.name, "Card (directly to worker, if accepted)"].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <div className="sticky -bottom-5 -mx-5 mt-5 flex gap-2 bg-white px-5 py-3 sm:-bottom-6 sm:-mx-6 sm:px-6">
              <button type="button" onClick={() => setBargainWorker(null)} disabled={sendingOffer} className="btn btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={sendingOffer || !(Number(offerAmount) > 0) || !workDescription.trim() || !(Number(estimatedHours) > 0) || !scheduledDate || !scheduledTime} className="btn btn-primary flex-1">{sendingOffer ? <Spinner /> : null} Send offer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default WorkerExplorer;
