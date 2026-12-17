import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { serverTimestamp } from "firebase/firestore";
import {
  FaBriefcase,
  FaCheckCircle,
  FaCertificate,
  FaCrosshairs,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaRupeeSign,
  FaUser,
} from "react-icons/fa";

import AuthShell from "../components/AuthShell";
import RoleTabs from "../components/RoleTabs";
import Field from "../components/Field";
import { FullPageLoader, Spinner } from "../components/Loader";
import { GoogleButton, OrDivider } from "../components/GoogleButton";
import { useAuth } from "../context/AuthContext";
import { loginWithGoogle, logoutUser, sendVerification, setDisplayName, signupUser } from "../services/auth";
import { saveUser } from "../services/firestore";
import { addWorker } from "../services/workerService";
import { saveWorkerDocuments } from "../services/documentService";
import DocumentPicker from "../components/worker/DocumentPicker";
import { TRADES } from "../utils/professions";
import { AUTH_THEMES } from "../utils/authTheme";
import { explainError } from "../utils/authErrors";
import { validateEmail } from "../utils/emailCheck";

const t = AUTH_THEMES.worker;

/**
 * Worker registration in two steps, so no profile exists without a confirmed email:
 *   1. create the account (email + password, or Google)  ->  confirm the email
 *   2. fill in the work profile (trade, rate, location...)
 */
function WorkerRegister() {
  const navigate = useNavigate();
  const { user, profile, loading, emailVerified, refreshProfile } = useAuth();

  /* ---------- step 1: account ---------- */
  const [account, setAccount] = useState({ name: "", email: "", password: "", confirm: "" });
  const [creating, setCreating] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  /* ---------- step 2: profile ---------- */
  const [form, setForm] = useState({ name: "", profession: "", experience: "", charge: "", phone: "", about: "", qualification: "" });
  const [docs, setDocs] = useState([]);
  const [place, setPlace] = useState({ lat: null, lng: null, label: "" });
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const setAcct = (key) => (e) => setAccount((a) => ({ ...a, [key]: e.target.value }));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const createAccount = async (e) => {
    e.preventDefault();
    setError("");

    const emailProblem = validateEmail(account.email);
    if (emailProblem) return setError(emailProblem);
    if (account.password.length < 6) return setError("Choose a password with at least 6 characters.");
    if (account.password !== account.confirm) return setError("The two passwords don't match.");

    setCreating(true);
    try {
      const credential = await signupUser(account.email.trim(), account.password);
      await setDisplayName(credential.user, account.name.trim()).catch(() => {});
      await sendVerification(credential.user).catch((err) => console.warn("Verification email failed:", err));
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
    setGoogleLoading(true);
    try {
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

    if (place.lat == null) return setError("Set your work location first. Customers find you on the map.");

    setSubmitting(true);
    try {
      const name = form.name.trim() || user.displayName || "";

      await addWorker({
        uid: user.uid,
        name,
        profession: form.profession,
        experience: form.experience,
        charge: Number(form.charge),
        location: place.label,
        phone: form.phone.trim(),
        email: user.email,
        about: form.about.trim(),
        qualification: form.qualification.trim(),
        documentCount: docs.length,
        lat: Number(place.lat),
        lng: Number(place.lng),
        available: true,
        lastSeen: serverTimestamp(),
        createdAt: new Date(),
      });

      await saveUser(user.uid, {
        name,
        email: user.email,
        phone: form.phone.trim(),
        role: "worker",
        createdAt: serverTimestamp(),
      });

      // The documents are private. A failure here must not undo the registration.
      if (docs.length) {
        try {
          await saveWorkerDocuments(user.uid, docs);
        } catch (docErr) {
          console.error(docErr);
          toast.error("You're registered, but your documents didn't upload. Add them from your dashboard.");
        }
      }

      await refreshProfile();
      toast.success("You're registered. Customers nearby can now find you.");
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
        asidePoints={["Set your own daily rate", "Accept or decline every request", "Your live location is shared only for jobs you accept", "Only 5% commission on completed jobs. Nothing before."]}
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
        asidePoints={["Set your own daily rate", "Accept or decline every request", "Your live location is shared only for jobs you accept", "Only 5% commission on completed jobs. Nothing before."]}
        footer={
          <>
            Already registered?{" "}
            <Link to="/login?as=worker" className={`font-bold underline ${t.link}`}>
              Log in
            </Link>
          </>
        }
      >
        <GoogleButton onClick={startWithGoogle} loading={googleLoading} disabled={creating}>
          Start with Google
        </GoogleButton>
        <OrDivider>or use your email</OrDivider>

        <form onSubmit={createAccount} className="space-y-4">
          <Field label="Full name" icon={FaUser} autoComplete="name" value={account.name} onChange={setAcct("name")} required />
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

          {error && (
            <p role="alert" className="rounded-xl bg-[#fdf3f1] p-3 text-sm font-semibold text-bad">
              {error}
            </p>
          )}

          <button type="submit" disabled={creating || googleLoading} className={`btn ${t.btn} btn-lg w-full`}>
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
      asidePoints={["Set your own daily rate", "Accept or decline every request", "Your live location is shared only for jobs you accept", "Only 5% commission on completed jobs. Nothing before."]}
    >
      <p className="mb-6 flex items-start gap-2 rounded-xl bg-saffron-300/30 p-3 text-sm text-plum-900" role="status">
        <FaCheckCircle className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
        <span>
          Email confirmed: <b>{user.email}</b>
        </span>
      </p>

      <form onSubmit={saveProfile} className="space-y-8">
        <fieldset className="space-y-4">
          <legend className="mb-1 font-display text-xl font-bold">About your work</legend>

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
                  {TRADES.map((trade) => (
                    <option key={trade.id} value={trade.id}>
                      {trade.id}
                    </option>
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

          <Field
            label="Daily rate"
            icon={FaRupeeSign}
            type="number"
            min="0"
            inputMode="numeric"
            hint="What you charge for a full day, in rupees."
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

        <fieldset className="space-y-3">
          <legend className="mb-1 font-display text-xl font-bold">Where you work</legend>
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

        <fieldset className="space-y-4">
          <legend className="mb-1 font-display text-xl font-bold">Qualifications</legend>
          <p className="text-sm text-muted">
            Optional, but customers trust workers who show their training. Upload certificates, licences or any
            other document that proves your skill. Only you and the WorkerConnect team can open them.
          </p>

          <Field
            label="Qualification or training (optional)"
            icon={FaCertificate}
            placeholder="e.g. ITI Electrician, 2019"
            maxLength={80}
            hint="Customers see this line on your profile."
            value={form.qualification}
            onChange={set("qualification")}
          />

          <DocumentPicker docs={docs} onChange={setDocs} disabled={submitting} />
          </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-1 font-display text-xl font-bold">Contact</legend>
          <Field
            label="Phone number"
            icon={FaPhone}
            type="tel"
            autoComplete="tel"
            hint="Customers you work with can call this number."
            value={form.phone}
            onChange={set("phone")}
            required
          />
        </fieldset>

        {error && (
          <p role="alert" className="rounded-xl bg-[#fdf3f1] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className={`btn ${t.btn} btn-lg w-full`}>
          {submitting && <Spinner />} {submitting ? "Registering…" : "Finish registration"}
        </button>
      </form>
    </AuthShell>
  );
}

export default WorkerRegister;
