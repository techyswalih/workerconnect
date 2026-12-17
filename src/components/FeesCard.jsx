import { useState } from "react";
import toast from "react-hot-toast";
import { FaCopy, FaExclamationTriangle } from "react-icons/fa";

import FeeBadge from "./FeeBadge";
import { Spinner } from "./Loader";
import { reportFeesPaid } from "../services/feeService";
import { useRegion } from "../context/RegionContext";
import { MAX_UNPAID_JOBS, OWNER_PAYMENTS, OWNER_UPI, PLATFORM_COMMISSION_RATE, summarizeFees, upiLink, validRef } from "../utils/fees";
import { toMillis } from "../utils/time";

/** The worker's 5% commissions: what's owed, how to pay it, and the history. */
export default function FeesCard({ fees, loading, error }) {
  const { region, money, dayMonth } = useRegion();
  const day = (ts) => {
    const ms = toMillis(ts);
    return ms ? dayMonth(ms) : "";
  };
  const rupees = (n) => money(n);
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // India pays by UPI. Other countries pay to their own account when one is configured (see utils/fees.js).
  const local = region.code !== "IN" ? OWNER_PAYMENTS[region.code] : null;
  const inInr = (n) => money(n); // always show the selected currency

  const { due, reported, dueAmount, reportedAmount } = summarizeFees(fees);
  const blocked = due.length >= MAX_UNPAID_JOBS;

  const copyId = async (id, label) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success(`${label} copied.`);
    } catch {
      toast.error(`Couldn't copy. The ${label} is ${id}`);
    }
  };
  const copyUpi = () => copyId(OWNER_UPI, "UPI ID");

  const submitReference = async (e) => {
    e.preventDefault();
    if (!validRef(reference)) {
      toast.error(`Enter the transaction ID from your ${local ? region.payment.name : "UPI"} app (8 to 30 letters or digits).`);
      return;
    }
    setSaving(true);
    try {
      await reportFeesPaid(due.map((f) => f.id), reference);
      toast.success("Thanks. We'll confirm it once it reaches our account.");
      setReference("");
    } catch (err) {
      console.error(err);
      toast.error(
        err.code === "permission-denied"
          ? "The database refused this. Publish the latest firestore.rules."
          : "Couldn't save that. Try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="surface skeleton h-28" aria-hidden="true" />;

  const shown = showAll ? fees : fees.slice(0, 5);

  return (
    <section className="surface p-4 sm:p-5" aria-label="Platform fees">
      <h2 className="text-xl font-bold">Platform fees</h2>
      <p className="mt-1 text-sm text-muted">
        WorkerConnect charges a <b className="text-ink">{(PLATFORM_COMMISSION_RATE * 100).toFixed(0)}% commission</b> on the agreed service price of each completed job. Your total due is calculated automatically. Nothing is charged until a job is finished.
      </p>

      {error && <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">{error}</p>}

      {blocked && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          <FaExclamationTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
          You have {due.length} unpaid fees. New jobs are paused until you pay.
        </p>
      )}

      {due.length > 0 ? (
        <div className="mt-4 rounded-2xl bg-lagoon-50 p-4">
          <p className="text-sm text-muted">You owe</p>
          <p className="font-display text-4xl font-extrabold text-lagoon-900">{rupees(dueAmount)}</p>
          <p className="text-sm text-muted">
            for {due.length} completed {due.length === 1 ? "job" : "jobs"}
          </p>

          <ol className="mt-4 space-y-3 text-sm">
            {local ? (
              <li>
                <b>1. Pay with {region.payment.name}.</b> Use any of: {region.payment.wallets}.
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white px-3 py-2 font-bold ring-1 ring-line">{local.id}</span>
                  <button type="button" onClick={() => copyId(local.id, "payment ID")} className="btn btn-outline">
                    <FaCopy aria-hidden="true" /> Copy
                  </button>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Pay exactly {rupees(dueAmount)}{local.holder ? ` to ${local.holder}` : ""}.
                </p>
                {local.qr && (
                  <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                    <img src={local.qr} alt={`${region.payment.name} QR code`} className="h-28 w-28 shrink-0 rounded-xl object-contain" />
                    <p className="text-sm text-muted">
                      <b className="block text-ink">Or scan this QR</b>
                      Scan it with your {region.payment.name} app and pay {rupees(dueAmount)}.
                    </p>
                  </div>
                )}
              </li>
            ) : (
            <li>
              <b>1. Pay with UPI.</b> This opens your UPI app with everything filled in.
              {region.code !== "IN" && (
                <span className="mt-1 block text-xs text-muted">
                  {region.payment.name} payment details for {region.name} aren't set up yet, so this fee ({inInr(dueAmount)}) can be paid through UPI.
                </span>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href={upiLink(dueAmount, `WorkerConnect fee for ${due.length} ${due.length === 1 ? "job" : "jobs"}`)}
                  className="btn btn-primary"
                >
                  Pay {inInr(dueAmount)} with UPI
                </a>
                <button type="button" onClick={copyUpi} className="btn btn-outline">
                  <FaCopy aria-hidden="true" /> Copy {OWNER_UPI}
                </button>
              </div>
              <p className="mt-2 text-xs text-muted">
                On a computer? Open your UPI app and pay {inInr(dueAmount)} to {OWNER_UPI}.
              </p>

              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                <img
                  src="/upi-qr.jpg"
                  alt={`UPI QR code for ${OWNER_UPI}`}
                  width="112"
                  height="116"
                  className="h-28 w-28 shrink-0 rounded-xl object-contain"
                />
                <p className="text-sm text-muted">
                  <b className="block text-ink">Or scan this QR</b>
                  Scan it with any UPI app, then enter {inInr(dueAmount)} yourself, because the QR doesn't fill in the
                  amount. Using one phone? Take a screenshot and pick it from your gallery inside your UPI app.
                </p>
              </div>
            </li>

            )}

            <li>
              <b>2. Enter the transaction ID</b> from your {local ? region.payment.name : "UPI"} app, so we can find your payment.
              <form onSubmit={submitReference} className="mt-2 flex gap-2">
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Transaction ID (UTR)"
                  aria-label="Transaction ID"
                  className="field"
                  maxLength={30}
                />
                <button type="submit" disabled={saving || !reference.trim()} className="btn btn-gold">
                  {saving && <Spinner />} I've paid
                </button>
              </form>
            </li>
          </ol>
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-[#dcf2e8] p-3 text-sm font-semibold text-[#17825c]">
          {reported.length > 0
            ? `Thanks. ${rupees(reportedAmount)} is waiting for us to confirm.`
            : "You're all paid up. A 5% commission is added when you complete a job."}
        </p>
      )}

      {due.length > 0 && reported.length > 0 && (
        <p className="mt-3 text-sm text-muted">{rupees(reportedAmount)} more is waiting for confirmation.</p>
      )}
      <p className="mt-3 text-xs text-muted">A payment only counts once we've confirmed it in our {local ? region.payment.name : "UPI"} account.</p>

      {fees.length > 0 && (
        <>
          <ul className="mt-4 divide-y divide-line" aria-label="Fee history">
            {shown.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">Job for {f.customerName || "a customer"}</span>
                  <span className="text-xs text-muted">{day(f.createdAt)}{Number.isFinite(Number(f.serviceAmount)) ? ` · 5% of ${rupees(f.serviceAmount)}` : " · Earlier fee"}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <b>{rupees(f.amount)}</b>
                  <FeeBadge status={f.status} />
                </span>
              </li>
            ))}
          </ul>
          {fees.length > 5 && (
            <button onClick={() => setShowAll((v) => !v)} className="btn btn-sm btn-soft mt-2">
              {showAll ? "Show fewer" : `Show all ${fees.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
