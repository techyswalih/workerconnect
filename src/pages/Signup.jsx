import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaPhone, FaUser } from "react-icons/fa";

import AuthShell from "../components/AuthShell";
import RoleTabs from "../components/RoleTabs";
import Field from "../components/Field";
import { Spinner } from "../components/Loader";
import RegionPicker from "../components/RegionPicker";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { GoogleButton, OrDivider } from "../components/GoogleButton";
import { auth } from "../services/firebase";
import { serverTimestamp } from "firebase/firestore";
import { loginWithGoogle, sendVerification, setDisplayName, signupUser } from "../services/auth";
import { ensureProfile } from "../services/firestore";
import { validateEmail } from "../utils/emailCheck";
import { homeFor } from "../utils/authRedirect";
import { AUTH_THEMES } from "../utils/authTheme";
import { explainError } from "../utils/authErrors";

const t = AUTH_THEMES.customer;
let signupDraft = { name: "", phone: "", email: "", password: "" };
let signupAcceptedLegal = false;

/** Customer sign-up. Workers register on their own page. */
function Signup() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const { region, phone: toPhone } = useRegion();

  const [form, setForm] = useState(() => ({ ...signupDraft }));
  const [acceptedLegal, setAcceptedLegal] = useState(signupAcceptedLegal);
  useEffect(() => { signupDraft = { ...form }; }, [form]);
  useEffect(() => { signupAcceptedLegal = acceptedLegal; }, [acceptedLegal]);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleGoogle = async () => {
    setError("");
    if (!acceptedLegal) { setError("Please read and accept the Terms and Conditions and Privacy Policy first."); return; }
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      await ensureProfile(auth.currentUser, { legalAcceptedAt: serverTimestamp(), legalVersion: "2026-12-01" }); // creates the customer profile on first use
      const profile = await refreshProfile();
      toast.success("Signed in with Google.");
      navigate(homeFor(profile), { replace: true });
    } catch (err) {
      console.error(err);
      setError(explainError(err, "write"));
      setGoogleLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    if (!acceptedLegal) { setError("Please read and accept the Terms and Conditions and Privacy Policy first."); return; }

    const emailProblem = validateEmail(form.email);
    if (emailProblem) {
      setError(emailProblem);
      return;
    }
    const phoneNumber = toPhone(form.phone);
    if (!/^\+\d{8,15}$/.test(phoneNumber)) {
      setError(`Enter a valid phone number. The ${region.dial} code for ${region.name} is added automatically.`);
      return;
    }
    if (form.password.length < 6) {
      setError(explainError({ code: "auth/weak-password" }));
      return;
    }

    setLoading(true);

    try {
      const credential = await signupUser(form.email.trim(), form.password);
      await setDisplayName(credential.user, form.name.trim()).catch(() => {});

      // The profile is created after the email is confirmed (the database refuses unconfirmed emails).
      try {
        localStorage.setItem("wc_pending_phone", phoneNumber);
      } catch {
        /* the dashboard asks for the phone again if storage is blocked */
      }

      try { localStorage.setItem("wc_pending_legal", JSON.stringify({ acceptedAt: new Date().toISOString(), version: "2026-12-01" })); } catch { /* consent remains required for this registration */ }
      await sendVerification(credential.user).catch((err) => console.warn("Verification email failed:", err));
      signupDraft = { name: "", phone: "", email: "", password: "" };
      signupAcceptedLegal = false;
      toast.success("Account created. Check your email to confirm it.");
      navigate("/verify-email", { replace: true });
    } catch (err) {
      console.error("Sign-up failed:", err);
      setError(explainError(err));
      setLoading(false);
    }
  };

  return (
    <AuthShell
      theme="customer"
      tabs={<RoleTabs active="customer" customerTo="/signup" workerTo="/worker-register" />}
      title="Create your account"
      subtitle="Free for customers. You only need it to book and follow a worker."
      asideTitle="Skilled help, a few minutes away."
      asidePoints={[
        "See electricians, plumbers, carpenters and painters on a map",
        "Send a request in one tap",
        "Watch your worker's live location once they accept",
      ]}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={`font-bold underline ${t.link}`}>
            Log in
          </Link>
        </>
      }
    >
      <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={loading || !acceptedLegal}>
        Sign up with Google
      </GoogleButton>

      <OrDivider>or sign up with email</OrDivider>

      <form onSubmit={handleSignup} className="space-y-4">
        <Field label="Full name" icon={FaUser} autoComplete="name" value={form.name} onChange={set("name")} required />
        <RegionPicker variant="field" label="Country (sets your currency, time and phone code)" />
        <Field
          label="Phone number"
          icon={FaPhone}
          type="tel"
          autoComplete="tel"
          placeholder={`${region.dial} …`}
          hint={`Shared with a worker only after you book them. ${region.dial} is added if you leave the country code out.`}
          value={form.phone}
          onChange={set("phone")}
          required
        />
        <Field label="Email" icon={FaEnvelope} type="email" autoComplete="email" value={form.email} onChange={set("email")} required />
        <Field
          label="Password"
          icon={FaLock}
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters."
          error={form.password && form.password.length < 6 ? "Use at least 6 characters." : ""}
          value={form.password}
          onChange={set("password")}
          required
        />

        <label className="flex items-start gap-3 rounded-xl border border-line bg-paper p-3 text-sm leading-relaxed">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#850D3C]" checked={acceptedLegal} onChange={(e) => setAcceptedLegal(e.target.checked)} />
          <span>I have read and agree to the <Link className="font-bold underline" to="/terms?returnTo=%2Fsignup">Terms and Conditions</Link> and <Link className="font-bold underline" to="/privacy?returnTo=%2Fsignup">Privacy Policy</Link>.</span>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading || googleLoading || !acceptedLegal} className={`btn ${t.btn} btn-lg w-full`}>
          {loading && <Spinner />} {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

export default Signup;
