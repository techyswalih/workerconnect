import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelope, FaLock } from "react-icons/fa";

import AuthShell from "../components/AuthShell";
import RoleTabs from "../components/RoleTabs";
import Field from "../components/Field";
import { GoogleButton, OrDivider } from "../components/GoogleButton";
import { Spinner } from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { auth } from "../services/firebase";
import { loginUser, loginWithGoogle, logoutUser, resetPassword } from "../services/auth";
import { ensureProfile } from "../services/firestore";
import { AUTH_THEMES } from "../utils/authTheme";
import { explainError } from "../utils/authErrors";
import { homeFor } from "../utils/authRedirect";

function Login() {
  const [params] = useSearchParams();
  const theme = params.get("as") === "worker" ? "worker" : "customer";
  const t = AUTH_THEMES[theme];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();

  /* Load (or repair) the profile that says customer / worker / owner, then go home. */
  const finish = async ({ allowCreate }) => {
    const existing = await ensureProfile(auth.currentUser, { allowCreate });

    if (!existing) {
      await logoutUser().catch(() => {});
      throw Object.assign(new Error("no worker profile"), { code: "app/no-worker-profile" });
    }

    const profile = await refreshProfile();
    toast.success("Welcome back.");
    navigate(homeFor(profile, location.state?.from), { replace: true });
  };

  const showError = (err, step) => {
    console.error(err);
    setError(
      err.code === "app/no-worker-profile"
        ? "No worker account uses this Google account yet. Join as a worker first."
        : explainError(err, step)
    );
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Step 1: Firebase checks the email and password.
    try {
      await loginUser(email.trim(), password);
    } catch (err) {
      showError(err);
      setLoading(false);
      return;
    }

    // Step 2: unconfirmed emails go to the "check your inbox" page; others load their profile.
    if (!auth.currentUser?.emailVerified) {
      toast("Please confirm your email first.");
      navigate("/verify-email", { replace: true });
      return;
    }

    try {
      await finish({ allowCreate: true });
    } catch (err) {
      showError(err, "read");
      await logoutUser().catch(() => {});
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setError("Type your email above first, then click Forgot password.");
      return;
    }
    setError("");
    try {
      await resetPassword(email.trim());
      toast.success("Reset link sent. Check your inbox and your spam folder.");
    } catch (err) {
      showError(err);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      await loginWithGoogle();
    } catch (err) {
      showError(err);
      setGoogleLoading(false);
      return;
    }

    try {
      // On the worker tab a Google account without a worker profile is turned away.
      await finish({ allowCreate: theme !== "worker" });
    } catch (err) {
      showError(err, "read");
      await logoutUser().catch(() => {});
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      theme={theme}
      tabs={<RoleTabs active={theme} customerTo="/login" workerTo="/login?as=worker" />}
      title={theme === "worker" ? "Worker log in" : "Welcome back"}
      subtitle={
        theme === "worker"
          ? "See your job requests and share your location on the way."
          : "Log in to book a worker and follow them live."
      }
      asideTitle={theme === "worker" ? "Your next job is waiting." : "Pick up where you left off."}
      asidePoints={
        theme === "worker"
          ? ["New requests show up instantly", "Share your location only for jobs you accept", "Get turn-by-turn directions in one tap"]
          : ["Follow your booked worker live on the map", "See arrival times as they drive to you", "Rebook trusted workers in a tap"]
      }
      footer={
        theme === "worker" ? (
          <>
            Not registered yet?{" "}
            <Link to="/worker-register" className={`font-bold underline ${t.link}`}>
              Join as a worker
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link to="/signup" className={`font-bold underline ${t.link}`}>
              Create a customer account
            </Link>
          </>
        )
      }
    >
      <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={loading}>
        Continue with Google
      </GoogleButton>

      <OrDivider>or log in with email</OrDivider>

      <form onSubmit={handleLogin} className="space-y-4" noValidate>
        <Field
          label="Email"
          icon={FaEnvelope}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          icon={FaLock}
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="button" onClick={handleForgot} className={`-mt-1 text-sm font-bold underline ${t.link}`}>
          Forgot password?
        </button>

        {error && (
          <p role="alert" className="rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || googleLoading || !email || !password}
          className={`btn ${t.btn} btn-lg w-full`}
        >
          {loading && <Spinner />} {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}

export default Login;
