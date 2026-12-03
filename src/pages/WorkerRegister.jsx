import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { serverTimestamp } from "firebase/firestore";
import {
  FaBriefcase,
  FaCheckCircle,
  FaCrosshairs,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMoneyBillWave,
  FaUser,
} from "react-icons/fa";

import AuthShell from "../components/AuthShell";
import RoleTabs from "../components/RoleTabs";
import Field from "../components/Field";
import { FullPageLoader, Spinner } from "../components/Loader";
import { GoogleButton, OrDivider } from "../components/GoogleButton";
import RegionPicker from "../components/RegionPicker";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { PLATFORM_FEE } from "../utils/fees";
import { loginWithGoogle, logoutUser, sendVerification, setDisplayName, signupUser } from "../services/auth";
import { saveUser } from "../services/firestore";
import { addWorker } from "../services/workerService";
import { submitVerification } from "../services/verificationService";
import IdDocumentFields from "../components/IdDocumentFields";
import { SECTORS, tradesIn } from "../utils/professions";
import { AUTH_THEMES } from "../utils/authTheme";
import { explainError } from "../utils/authErrors";
import { validateEmail } from "../utils/emailCheck";

const t = AUTH_THEMES.worker;
let workerAccountDraft = { name: "", email: "", password: "", confirm: "" };
let workerAcceptedLegal = false;

/**
 * Worker registration in two steps, so no profile exists without a confirmed email:
 *   1. create the account (email + password, or Google)  ->  confirm the email
 *   2. fill in the work profile (trade, rate, location...)
 */
const STEPS = ["Create account", "Confirm email", "Your work profile"];

/** Progress header shown above each registration step. */
function Stepper({ current }) {
  return (
    <ol className="mb-6 grid grid-cols-3 gap-2" aria-label="Registration progress">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === current ? "step" : undefined}>
          <div className={`h-1.5 rounded-full ${i <= current ? "bg-gold-400" : "bg-line"}`} />
          <p className={`mt-2 flex items-center gap-2 text-xs font-bold ${i === current ? "text-ink" : "text-muted"}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.65rem] ${i < current ? "bg-ok text-white" : i === current ? "bg-gold-400 text-[#0a0a0a]" : "bg-paper text-muted ring-1 ring-line"}`}>
              {i < current ? "✓" : i + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

const SectionTitle = ({ n, children }) => (
  <legend className="mb-2 flex items-center gap-2.5 font-display text-lg font-bold">
    <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-400 text-sm text-[#0a0a0a]">{n}</span>
    {children}
  </legend>
);

function WorkerRegister() {
  const navigate = useNavigate();
  const { user, profile, loading, emailVerified, refreshProfile } = useAuth();
  const { region, money, toStored, phone: toPhone, example } = useRegion();
  const feeLine = `A flat ${money(PLATFORM_FEE)} per completed job. Nothing before.`;

  /* ---------- step 1: account ---------- */
  const [account, setAccount] = useState(() => ({ ...workerAccountDraft }));
  const [acceptedLegal, setAcceptedLegal] = useState(workerAcceptedLegal);
  useEffect(() => { workerAccountDraft = { ...account }; }, [account]);
  useEffect(() => { workerAcceptedLegal = acceptedLegal; }, [acceptedLegal]);
  const [creating, setCreating] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  /* ---------- step 2: profile ---------- */
  const [form, setForm] = useState({ name: "", profession: "", experience: "", charge: "", phone: "", about: "" });
  const [place, setPlace] = useState({ lat: null, lng: null, label: "" });
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [docs, setDocs] = useState({ docType: "", front: "", back: "", selfie: "" });

  const [error, setError] = useState("");

  const setAcct = (key) => (e) => setAccount((a) => ({ ...a, [key]: e.target.value }));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const createAccount = async (e) => {
    e.preventDefault();
    setError("");
    if (!acceptedLegal) return setError("Please read and accept the Terms and Conditions and Privacy Policy first.");

    const emailProblem = validateEmail(account.email);
    if (emailProblem) return setError(emailProblem);
    if (account.password.length < 6) return setError("Choose a password with at least 6 characters.");
    if (account.password !== account.confirm) return setError("The two passwords don't match.");

    setCreating(true);
    try {
      const credential = await signupUser(account.email.trim(), account.password);
      await setDisplayName(credential.user, account.name.trim()).catch(() => {});
      try { localStorage.setItem("wc_worker_legal_consent", JSON.stringify({ acceptedAt: new Date().toISOString(), version: "2026-12-01" })); } catch { /* consent was required in the form */ }
      await sendVerification(credential.user).catch((err) => console.warn("Verification email failed:", err));
      workerAccountDraft = { name: "", email: "", password: "", confirm: "" };
      workerAcceptedLegal = false;
      toast.success("Account created. Check your email to confirm it.");
      navigate("/verify-email?next=/worker-register", { replace: true });
    } catch (err) {
      console.error(err);
      setError(explainError(err));
      setCreating(false);
    }
  };

  const startWithGoogle = async () => {
    setError("");
    if (!acceptedLegal) { setError("Please read and accept the Terms and Conditions and Privacy Policy first."); return; }
    setGoogleLoading(true);
    try {
      try { localStorage.setItem("wc_worker_legal_consent", JSON.stringify({ acceptedAt: new Date().toISOString(), version: "2026-12-01" })); } catch { /* consent was required in the form */ }
      await loginWithGoogle(); // Google emails are already confirmed, so this goes straight to step 2
    } catch (err) {
      console.error(err);
      setError(explainError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  /* The coordinates are what matter; the street address is a nicety. */
  const useMyLocation = () => {
    if (!window.isSecureContext || !navigator.geolocation) {
      toast.error("Location needs a secure (HTTPS) connection and a browser that supports it.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        let label = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        try {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
          );
          const data = await res.json();
          if (data.results?.length) label = data.results[0].formatted_address;
        } catch (err) {
          console.warn("Reverse geocoding failed, using coordinates:", err);
        }

        setPlace({ lat, lng, label });
        setLocating(false);
        toast.success("Location saved.");
      },
      (err) => {
        console.error(err);
        setLocating(false);
        toast.error(
          err.code === 1
            ? "Location is blocked. Allow it in your browser's site settings, then try again."
            : "We couldn't find your position. Turn on GPS and try again."
        );
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setError("");

    if (!Number.isFinite(Number(form.charge)) || Number(form.charge) <= 0) return setError("Enter a valid positive daily rate.");
    const storedCharge = toStored(form.charge);
    if (!(storedCharge > 0) || storedCharge > 1000000) return setError("That daily rate is too high. Enter a realistic amount.");
    const phoneNumber = toPhone(form.phone);
    if (!/^\+\d{8,15}$/.test(phoneNumber)) return setError(`Enter a valid phone number. The ${region.dial} code for ${region.name} is added automatically.`);
    if (place.lat == null) return setError("Set your work location first. Customers find you on the map.");
    if (!docs.docType || !docs.front || !docs.selfie) {
      return setError("Upload your ID: choose the document, then add the front of the ID and a selfie.");
    }

    setSubmitting(true);
    try {
      const name = form.name.trim() || user.displayName || "";

      await addWorker({
        uid: user.uid,
        name,
        profession: form.profession,
        experience: form.experience,
        charge: storedCharge, // saved in the base currency, shown to everyone in their own currency
        country: region.code,
        location: place.label,
        phone: phoneNumber,
        email: user.email,
        about: form.about.trim(),
        lat: Number(place.lat),
        lng: Number(place.lng),
        available: true,
        lastSeen: serverTimestamp(),
        createdAt: new Date(),
      });

      let legalConsent = null;
      try {
        legalConsent = JSON.parse(localStorage.getItem("wc_worker_legal_consent") || "null");
        localStorage.removeItem("wc_worker_legal_consent");
      } catch { /* retain account flow if storage is unavailable */ }
      await saveUser(user.uid, {
        name,
        email: user.email,
        phone: phoneNumber,
        country: region.code,
        role: "worker",
        legalAcceptedAt: legalConsent?.acceptedAt ? new Date(legalConsent.acceptedAt) : serverTimestamp(),
        legalVersion: legalConsent?.version || "2026-12-01",
        createdAt: serverTimestamp(),
      });

      // The ID goes to the owner for review. If it fails, the dashboard asks for it again.
      try {
        await submitVerification({ uid: user.uid, workerName: name, ...docs });
      } catch (verifyErr) {
        console.error(verifyErr);
        toast.error("You're registered, but the ID upload failed. Upload it again from your dashboard.");
      }

      await refreshProfile();
      toast.success("You're registered. Your ID is being checked.");
      navigate("/worker-dashboard", { replace: true });
    } catch (err) {
      console.error(err);
      setError(explainError(err, "write"));
      setSubmitting(false);
    }
  };

  if (loading) return <FullPageLoader />;

  // Signed in but the email isn't confirmed yet: confirm first.
  if (user && !emailVerified) return <Navigate to="/verify-email?next=/worker-register" replace />;

  // Already a worker: nothing to register.
  if (user && profile?.role === "worker") return <Navigate to="/worker-dashboard" replace />;

  const tabs = <RoleTabs active="worker" customerTo="/signup" workerTo="/worker-register" />;

  /* ---------- this login is already a customer account ---------- */
  if (user && profile && profile.role !== "worker") {
    return (
      <AuthShell
        theme="worker"
        tabs={tabs}
        title="This is a customer account"
        subtitle={`${user.email} is already registered as a customer, and an account can't switch roles.`}
        asideTitle="Jobs that come to you."
        asidePoints={["Set your own daily rate, in your own currency", "Accept, decline or counter every request", "Customers never see your phone number: calls go through the app", "Your live location is shared only for jobs you accept", feeLine]}
      >
        <p className="text-sm text-muted">Log out and register with a different email address to become a worker.</p>
        <button onClick={() => logoutUser()} className="btn btn-plum btn-lg mt-5 w-full">
          Log out
        </button>
      </AuthShell>
    );
  }

  /* ---------- step 1: create the account ---------- */
  if (!user) {
    return (
      <AuthShell
        theme="worker"
        tabs={tabs}
        title="Join as a worker"
        subtitle="First create your account. We'll email you a link to confirm it's really you."
        asideTitle="Jobs that come to you."
        asidePoints={["Set your own daily rate, in your own currency", "Accept, decline or counter every request", "Customers never see your phone number: calls go through the app", "Your live location is shared only for jobs you accept", feeLine]}
        footer={
          <>
            Already registered?{" "}
            <Link to="/login?as=worker" className={`font-bold underline ${t.link}`}>
              Log in
            </Link>
          </>
        }
      >
        <GoogleButton onClick={startWithGoogle} loading={googleLoading} disabled={creating || !acceptedLegal}>
          Start with Google
        </GoogleButton>
        <OrDivider>or use your email</OrDivider>

        <Stepper current={0} />
        <form onSubmit={createAccount} className="space-y-4">
          <Field label="Full name" icon={FaUser} autoComplete="name" value={account.name} onChange={setAcct("name")} required />
          <RegionPicker variant="field" label="Country (sets your currency, time and phone code)" />
          <Field label="Email" icon={FaEnvelope} type="email" autoComplete="email" value={account.email} onChange={setAcct("email")} required />
          <Field
            label="Password"
            icon={FaLock}
            type="password"
            autoComplete="new-password"
            hint="At least 6 characters."
            error={account.password && account.password.length < 6 ? "Use at least 6 characters." : ""}
            value={account.password}
            onChange={setAcct("password")}
            required
          />
          <Field
            label="Confirm password"
            icon={FaLock}
            type="password"
            autoComplete="new-password"
            error={account.confirm && account.confirm !== account.password ? "The two passwords don't match." : ""}
            value={account.confirm}
            onChange={setAcct("confirm")}
            required
          />

          <label className="flex items-start gap-3 rounded-xl border border-line bg-paper p-3 text-sm leading-relaxed">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-[#850D3C]" checked={acceptedLegal} onChange={(e) => setAcceptedLegal(e.target.checked)} />
            <span>I have read and agree to the <Link className="font-bold underline" to="/terms?returnTo=%2Fworker-register">Terms and Conditions</Link> and <Link className="font-bold underline" to="/privacy?returnTo=%2Fworker-register">Privacy Policy</Link>.</span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
              {error}
            </p>
          )}

          <button type="submit" disabled={creating || googleLoading || !acceptedLegal} className={`btn ${t.btn} btn-lg w-full`}>
            {creating && <Spinner />} {creating ? "Creating account…" : "Create account"}
          </button>
        </form>
      </AuthShell>
    );
  }

  /* ---------- step 2: the work profile (email is confirmed) ---------- */
  return (
    <AuthShell
      wide
      theme="worker"
      tabs={tabs}
      title="Tell customers about your work"
      subtitle="Last step. This is what customers see when they choose a worker."
      asideTitle="Jobs that come to you."
      asidePoints={["Set your own daily rate, in your own currency", "Accept, decline or counter every request", "Customers never see your phone number: calls go through the app", "Your live location is shared only for jobs you accept", feeLine]}
    >
      <Stepper current={2} />
      <p className="mb-6 flex items-start gap-2 rounded-xl bg-saffron-300/30 p-3 text-sm text-plum-900" role="status">
        <FaCheckCircle className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
        <span>
          Email confirmed: <b>{user.email}</b>
        </span>
      </p>

      <form onSubmit={saveProfile} className="space-y-5">
        <fieldset className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <SectionTitle n="1">About your work</SectionTitle>

          <Field
            label="Full name"
            icon={FaUser}
            autoComplete="name"
            value={form.name || user.displayName || ""}
            onChange={set("name")}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profession" className="mb-1.5 block text-sm font-semibold">
                Trade
              </label>
              <div className="relative">
                <FaBriefcase aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
                <select id="profession" className="field pl-10" value={form.profession} onChange={set("profession")} required>
                  <option value="" disabled>
                    Choose your trade
                  </option>
                  {SECTORS.map((sec) => (
                    <optgroup key={sec.id} label={sec.label}>
                      {tradesIn(sec.id).map((trade) => (
                        <option key={trade.id} value={trade.id}>
                          {trade.id}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <Field
              label="Experience (years)"
              type="number"
              min="0"
              max="60"
              inputMode="numeric"
              value={form.experience}
              onChange={set("experience")}
              required
            />
          </div>

          <RegionPicker variant="field" label="Country (sets your currency, time and phone code)" />

          <Field
            label={`Daily Rate (${region.symbol})`}
            icon={FaMoneyBillWave}
            type="number"
            min="1"
            step="any"
            inputMode="decimal"
            placeholder={`e.g. ${example(600)}`}
            hint={`Your expected charge for a full day, in ${region.currency}. Customers in other countries see it converted.`}
            value={form.charge}
            onChange={set("charge")}
            required
          />

          <Field
            as="textarea"
            rows={3}
            label="About you (optional)"
            placeholder="The kind of jobs you do best, tools you bring, languages you speak."
            value={form.about}
            onChange={set("about")}
          />
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <SectionTitle n="2">Where you work</SectionTitle>
          <p className="text-sm text-muted">
            We pin you on the map at your current position so customers can see how far you are.
          </p>

          <button type="button" onClick={useMyLocation} disabled={locating} className="btn btn-soft btn-lg w-full sm:w-auto">
            {locating ? <Spinner /> : <FaCrosshairs aria-hidden="true" />}
            {locating ? "Finding you…" : place.lat != null ? "Update my location" : "Use my current location"}
          </button>

          {place.lat != null && (
            <p className="flex items-start gap-2 rounded-xl bg-lagoon-50 p-3 text-sm text-lagoon-900" role="status">
              <FaCheckCircle className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
              <span>{place.label}</span>
            </p>
          )}
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <SectionTitle n="3">Contact</SectionTitle>
          <Field
            label="Phone number"
            icon={FaPhone}
            type="tel"
            autoComplete="tel"
            placeholder={`${region.dial} …`}
            hint={`Customers you work with can call this number. ${region.dial} is added if you leave the country code out.`}
            value={form.phone}
            onChange={set("phone")}
            required
          />
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <SectionTitle n="4">Your ID</SectionTitle>
          <p className="text-sm text-muted">
            Upload a government photo ID so customers can trust you. The owner checks it by hand, and you get an "ID verified"
            badge once it's approved.
          </p>
          <IdDocumentFields value={docs} onChange={setDocs} disabled={submitting} />
        </fieldset>

        {error && (
          <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <div className="sticky bottom-0 -mx-1 border-t border-line bg-paper/95 px-1 py-3 backdrop-blur">
          <button type="submit" disabled={submitting} className={`btn ${t.btn} btn-lg w-full`}>
            {submitting && <Spinner />} {submitting ? "Registering…" : "Finish registration"}
          </button>
          <p className="mt-2 text-center text-xs text-muted">By registering you agree that calls with customers are recorded for training purposes.</p>
        </div>
      </form>
    </AuthShell>
  );
}

export default WorkerRegister;
