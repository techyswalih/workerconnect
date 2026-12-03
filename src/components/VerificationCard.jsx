import { useState } from "react";
import toast from "react-hot-toast";
import { FaCheckCircle, FaClock, FaExclamationTriangle } from "react-icons/fa";

import IdDocumentFields from "./IdDocumentFields";
import { Spinner } from "./Loader";
import { useMyVerification } from "../hooks/useVerification";
import { submitVerification } from "../services/verificationService";
import { idLabel } from "../utils/idDocs";

const EMPTY = { docType: "", front: "", back: "", selfie: "" };

/** The worker's ID check: upload, wait for review, or fix and resend. */
export default function VerificationCard({ uid, workerName }) {
  const { verification, loading } = useMyVerification(uid);
  const [docs, setDocs] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const status = verification?.status;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!docs.docType || !docs.front || !docs.selfie) {
      setError("Choose your document and add the front of the ID and a selfie.");
      return;
    }

    setSaving(true);
    try {
      await submitVerification({ uid, workerName, ...docs });
      setDocs(EMPTY);
      toast.success("Sent for review. We'll update this page once it's checked.");
    } catch (err) {
      console.error(err);
      setError(
        err.code === "permission-denied"
          ? "The database refused the upload. Publish the latest firestore.rules in the Firebase Console."
          : "The upload failed. Check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="surface skeleton h-24" aria-hidden="true" />;

  if (status === "approved") {
    return (
      <section className="surface flex items-start gap-3 border-[#8fcfb5] bg-[#e1f3ea] p-4 sm:p-5" aria-label="ID verification">
        <FaCheckCircle className="mt-1 shrink-0 text-xl text-ok" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold">Your ID is verified</h2>
          <p className="text-sm text-muted">
            Customers see an "ID verified" badge on your profile. ({idLabel(verification.docType)})
          </p>
        </div>
      </section>
    );
  }

  if (status === "pending") {
    return (
      <section className="surface flex items-start gap-3 p-4 sm:p-5" aria-label="ID verification">
        <FaClock className="mt-1 shrink-0 text-xl text-lagoon-600" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold">ID under review</h2>
          <p className="text-sm text-muted">
            You sent your {idLabel(verification.docType)}. You'll get the "ID verified" badge once it has been checked. You
            can keep working in the meantime.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="surface p-4 sm:p-5" aria-label="ID verification">
      <h2 className="text-xl font-bold">Verify your identity</h2>

      {status === "rejected" ? (
        <p role="alert" className="mt-2 flex items-start gap-2 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          <FaExclamationTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Your last upload wasn't accepted{verification.reason ? `: ${verification.reason}` : "."} Please send it again.
          </span>
        </p>
      ) : (
        <p className="mt-1 text-sm text-muted">
          Upload a government photo ID so customers can trust you. Verified workers get an "ID verified" badge.
        </p>
      )}

      <form onSubmit={submit} className="mt-4 space-y-4">
        <IdDocumentFields value={docs} onChange={setDocs} disabled={saving} />

        {error && (
          <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button type="submit" disabled={saving} className="btn btn-primary w-full sm:w-auto">
          {saving && <Spinner />} {saving ? "Uploading…" : "Send for review"}
        </button>
      </form>
    </section>
  );
}
