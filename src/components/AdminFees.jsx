import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import FeeBadge from "./FeeBadge";
import { Spinner } from "./Loader";
import { confirmFee, rejectFee } from "../services/feeService";
import { useRegion } from "../context/RegionContext";
import { summarizeFees } from "../utils/fees";
import { toMillis } from "../utils/time";

const when = (ts, dateTime) => {
  const ms = toMillis(ts);
  return ms ? dateTime(ms) : "–";
};

const FILTERS = [
  ["all", "All"],
  ["due", "Due"],
  ["reported", "To confirm"],
  ["received", "Received"],
];

/** Owner's view of the per-job fees: confirm the ones that reached your UPI account. */
export default function AdminFees({ fees, loading, error, search, adminUid }) {
  const { money: rupees, dateTime } = useRegion();
  const [filter, setFilter] = useState("reported");
  const [busyId, setBusyId] = useState(null);

  const stats = summarizeFees(fees);

  // Fees paid together share one reference, so show what each payment should add up to.
  const refTotals = useMemo(() => {
    const totals = {};
    fees.forEach((f) => {
      if (f.paymentRef) totals[f.paymentRef] = (totals[f.paymentRef] || 0) + (Number(f.amount) || 0);
    });
    return totals;
  }, [fees]);

  const q = search.trim().toLowerCase();
  const list = fees.filter(
    (f) =>
      (filter === "all" || f.status === filter) &&
      (!q || [f.workerName, f.customerName, f.paymentRef].some((v) => String(v || "").toLowerCase().includes(q)))
  );

  const act = async (fee, action, message) => {
    setBusyId(fee.id);
    try {
      await action();
      toast.success(message);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't update that fee. Try again.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="flex items-center gap-2 font-semibold text-lagoon-700"><Spinner /> Loading fees…</p>;

  return (
    <section className="space-y-4">
      {error && <p role="alert" className="rounded-2xl bg-[#f7e4e8] p-4 text-sm font-semibold text-bad">{error}</p>}

      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Due from workers", stats.dueAmount, `${stats.due.length} fees`],
          ["To confirm", stats.reportedAmount, `${stats.reported.length} fees`],
          ["Received", stats.receivedAmount, `${stats.received.length} fees`],
        ].map(([label, amount, count]) => (
          <div key={label} className="surface p-3 sm:p-4">
            <dt className="text-xs font-bold text-muted sm:text-sm">{label}</dt>
            <dd className="mt-1 font-display text-2xl font-extrabold text-lagoon-900 sm:text-3xl">{rupees(amount)}</dd>
            <dd className="text-xs text-muted">{count}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter fees">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              filter === value ? "border-lagoon-700 bg-lagoon-700 text-white" : "border-line bg-white hover:border-lagoon-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="surface p-6 text-center text-muted">No fees in this list.</p>}

      {list.map((f) => (
        <article key={f.id} className="surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{f.workerName || "Worker"}</p>
            <div className="flex items-center gap-2">
              <b className="font-display text-lg">{rupees(f.amount)}</b>
              <FeeBadge status={f.status} />
            </div>
          </div>
          <p className="mt-1 text-sm text-muted">
            Job for {f.customerName || "a customer"} · completed {when(f.createdAt, dateTime)}
          </p>

          {f.paymentRef && (
            <p className="mt-2 rounded-xl bg-paper p-2.5 text-sm">
              Transaction ID: <b className="break-all">{f.paymentRef}</b>
              <span className="block text-xs text-muted">
                Reported {when(f.reportedAt, dateTime)}. Look for {rupees(refTotals[f.paymentRef])} with this ID in your UPI app.
              </span>
            </p>
          )}

          {f.status === "received" && <p className="mt-2 text-sm text-muted">Received {when(f.receivedAt, dateTime)}</p>}

          {f.status !== "received" && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => act(f, () => confirmFee(f.id, adminUid), "Marked as received.")}
                disabled={busyId === f.id}
                className="btn btn-sm btn-ok"
              >
                {busyId === f.id && <Spinner />} {f.status === "reported" ? "Mark received" : "Mark received (paid another way)"}
              </button>
              {f.status === "reported" && (
                <button
                  onClick={() => act(f, () => rejectFee(f.id), "Sent back to the worker as unpaid.")}
                  disabled={busyId === f.id}
                  className="btn btn-sm btn-danger"
                >
                  Not found in my account
                </button>
              )}
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
