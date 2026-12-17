import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelopeOpenText } from "react-icons/fa";
import { serverTimestamp } from "firebase/firestore";

import AuthShell from "../components/AuthShell";
import { FullPageLoader, Spinner } from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { auth } from "../services/firebase";
import { logoutUser, sendVerification } from "../services/auth";
import { ensureProfile } from "../services/firestore";
import { explainError } from "../utils/authErrors";
import { homeFor } from "../utils/authRedirect";

const COOLDOWN = 60; // seconds between "resend" clicks

/** "Check your inbox" screen. Moves on by itself once the link has been opened. */
export default function VerifyEmail() {
  const { user, emailVerified, loading, refreshUser, refreshProfile } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = params.get("next") || "";

  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const busy = useRef(false);

  /* Verified: workers finish their profile, customers get a profile and go home. */
  const proceed = useCallback(async () => {
    if (next.startsWith("/worker-register")) {
      navigate(next, { replace: true });
      return;
    }
    try {
      let phone = "";
      try {
        phone = localStorage.getItem("wc_pending_phone") || "";
        localStorage.removeItem("wc_pending_phone");
      } catch {
        /* storage can be blocked: the phone box on the dashboard asks again */
      }
      let legal = null;
      try {
        legal = JSON.parse(localStorage.getItem("wc_pending_legal") || "null");
        localStorage.removeItem("wc_pending_legal");
      } catch { /* account profile can still be repaired if local storage is unavailable */ }
      await ensureProfile(auth.currentUser, {
        phone,
        legalAcceptedAt: legal?.acceptedAt ? new Date(legal.acceptedAt) : serverTimestamp(),
        legalVersion: legal?.version || "2026-12-01",
      });
      const profile = await refreshProfile();
      toast.success("Email confirmed. Welcome to WorkerConnect!");
      navigate(homeFor(profile), { replace: true });
    } catch (err) {
      console.error(err);
      setError(explainError(err, "write"));
    }
  }, [next, navigate, refreshProfile]);

  const check = useCallback(
    async (silent) => {
      if (busy.current) return;
      busy.current = true;
      if (!silent) setChecking(true);
      try {
        const current = await refreshUser();
        if (current?.emailVerified) await proceed();
        else if (!silent) toast("Not confirmed yet. Open the link in your email, then try again.");
      } catch (err) {
        console.error(err);
        if (!silent) setError(explainError(err));
      } finally {
        busy.current = false;
        setChecking(false);
      }
    },
    [refreshUser, proceed]
  );

  // Already confirmed (for example after Google sign-in): carry straight on.
  useEffect(() => {
    if (user && emailVerified) queueMicrotask(proceed);
  }, [user, emailVerified, proceed]);

  // Not confirmed: look again every few seconds, so the page moves on as soon as the link is opened.
  useEffect(() => {
    if (!user || emailVerified) return;
    const id = setInterval(() => check(true), 4000);
    return () => clearInterval(id);
  }, [user, emailVerified, check]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const resend = async () => {
    setSending(true);
    setError("");
    try {
      await sendVerification(auth.currentUser);
      toast.success("Sent again. Check your inbox and your spam folder.");
      setCooldown(COOLDOWN);
    } catch (err) {
      console.error(err);
      setError(explainError(err));
    } finally {
      setSending(false);
    }
  };

  const useAnotherEmail = async () => {
    await logoutUser().catch(() => {});
    navigate(next.startsWith("/worker-register") ? "/worker-register" : "/signup", { replace: true });
  };

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  const worker = next.startsWith("/worker-register");

  return (
    <AuthShell
      theme={worker ? "worker" : "customer"}
      title="Check your email"
      subtitle="We need to confirm this is really your address before you can use WorkerConnect."
      asideTitle="One quick step to keep everyone safe."
      asidePoints={[
        "Only real, confirmed email addresses can book or take jobs",
        "It stops fake accounts and protects customers and workers",
        "It takes less than a minute",
      ]}
    >
      <div className="text-center">
        <span className="tile3d mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gold-400 text-3xl text-[#050A18]">
          <FaEnvelopeOpenText aria-hidden="true" />
        </span>
        <p className="mt-5 text-muted">We sent a confirmation link to</p>
        <p className="mt-1 break-all font-display text-xl font-extrabold text-lagoon-900">{user.email}</p>
        <p className="mt-3 text-sm text-muted">
          Open the email and tap the link. If you can't see it, check your <b>spam</b> or <b>promotions</b> folder.
          This page continues by itself once you've confirmed.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          {error}
        </p>
      )}

      <div className="mt-6 space-y-3">
        <button onClick={() => check(false)} disabled={checking} className={`btn ${worker ? "btn-plum" : "btn-primary"} btn-lg w-full`}>
          {checking && <Spinner />} I've confirmed my email
        </button>
        <button onClick={resend} disabled={sending || cooldown > 0} className="btn btn-outline w-full">
          {sending && <Spinner />} {cooldown > 0 ? `Send again in ${cooldown}s` : "Send the email again"}
        </button>
        <button onClick={useAnotherEmail} className="w-full text-sm font-bold text-muted underline">
          Wrong address? Use a different email
        </button>
      </div>
    </AuthShell>
  );
}
