import { Link } from "react-router-dom";
import { FaShieldAlt, FaKey, FaEnvelope, FaArrowLeft } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { resetPassword } from "../services/auth";
import toast from "react-hot-toast";

export default function SecuritySettings() {
  const { user, role } = useAuth();
  const sendReset = async () => { try { await resetPassword(user.email); toast.success("Password reset link sent to your email."); } catch (e) { toast.error(e.message || "Could not send reset link."); } };
  return <div className="min-h-screen wc-app"><Navbar/><main className="wc-page wc-narrow"><Link to={role==="worker"?"/worker-dashboard":"/customer-dashboard"} className="wc-back"><FaArrowLeft/> Back to dashboard</Link><div className="wc-heading"><span className="wc-eyebrow">IDENTITY & CREDENTIAL VAULT</span><h1>Account Security</h1><p>Manage the security of your WorkerConnect account.</p></div><section className="wc-panel wc-security-card"><div className="wc-security-icon"><FaShieldAlt/></div><div><h2>Account protected</h2><p>Your account is authenticated through Firebase Authentication.</p></div><span className="wc-status">ACTIVE</span></section><section className="wc-panel wc-security-card"><div className="wc-security-icon"><FaEnvelope/></div><div><h2>Email address</h2><p>{user?.email || "No email available"}</p><small>{user?.emailVerified?"Email verified":"Email verification pending"}</small></div></section><section className="wc-panel wc-security-card"><div className="wc-security-icon"><FaKey/></div><div><h2>Change password</h2><p>Send a secure password reset link to your registered email.</p><button className="wc-3d-button" onClick={sendReset}>Send reset link</button></div></section><p className="wc-note">Passkey enrollment is not enabled in this project yet. This page does not pretend that a passkey has been registered.</p></main></div>;
}
