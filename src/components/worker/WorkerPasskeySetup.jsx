import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaFingerprint, FaShieldAlt } from "react-icons/fa";
import { enrollWorkerPasskey, getWorkerPasskeyStatus, isPasskeySupported } from "../../services/passkeyService";
import { Spinner } from "../Loader";

export default function WorkerPasskeySetup() {
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    try {
      const result = await getWorkerPasskeyStatus();
      setEnrolled(Boolean(result.enrolled));
      setError("");
    } catch (e) {
      setError(e.message || "Could not check passkey status.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { refresh(); }, []);

  const setup = async () => {
    setSaving(true);
    setError("");
    try {
      await enrollWorkerPasskey();
      setEnrolled(true);
      toast.success("Worker passkey registered on this device.");
    } catch (e) {
      console.error(e);
      setError(e.message || "Passkey setup failed. Try again on a supported device.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="surface p-4 text-sm text-muted">Checking worker passkey…</section>;
  return (
    <section className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between" aria-label="Worker passkey security">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-lagoon-900 text-lg text-white"><FaFingerprint /></span>
        <div>
          <h2 className="font-bold text-lagoon-900">Job-start passkey</h2>
          <p className="mt-1 text-sm text-muted">Use your device's face, fingerprint, or screen lock. WorkerConnect does not store your biometric.</p>
          {enrolled && <p className="mt-1 text-xs font-bold text-ok"><FaShieldAlt className="mr-1 inline" /> Passkey registered</p>}
          {error && <p role="alert" className="mt-2 text-xs font-semibold text-bad">{error}</p>}
        </div>
      </div>
      {!enrolled && (
        <button type="button" onClick={setup} disabled={saving || !isPasskeySupported()} className="btn btn-plum shrink-0">
          {saving && <Spinner />} {saving ? "Setting up…" : "Register passkey"}
        </button>
      )}
      {!isPasskeySupported() && <p className="text-xs text-muted">Use a recent browser with passkey support.</p>}
    </section>
  );
}
