import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaKey } from "react-icons/fa";
import toast from "react-hot-toast";
import { resetPassword } from "../services/auth";

export default function PasswordRecovery() {
  const [email,setEmail]=useState(""); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);try{await resetPassword(email.trim());toast.success("Password reset link sent. Check your inbox and spam folder.");}catch(err){toast.error(err.message||"Could not send reset link.");}finally{setBusy(false);}};
  return <main className="wc-recovery"><section className="wc-panel wc-recovery-panel"><Link to="/login" className="wc-back"><FaArrowLeft/> Return to login</Link><div className="wc-security-icon"><FaKey/></div><span className="wc-eyebrow">CREDENTIAL RECOVERY PROTOCOL</span><h1>Password Recovery</h1><p>Enter your account email to receive a secure Firebase password reset link.</p><form onSubmit={submit}><label htmlFor="recovery-email">Registered email address</label><input id="recovery-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button className="wc-3d-button" disabled={busy}>{busy?"Sending…":"Send recovery link"}</button></form></section></main>;
}
