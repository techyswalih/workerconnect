import { useState } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { updateUser } from "../services/firestore";
import { resetPassword } from "../services/auth";

export default function AccountSettings() {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [address, setAddress] = useState("");
  const [addresses, setAddresses] = useState(profile?.savedAddresses || []);
  const [saving, setSaving] = useState(false);
  const save = async (e) => { e.preventDefault(); if (phone && phone.replace(/\D/g, "").length < 7) return toast.error("Enter a valid phone number."); setSaving(true); try { await updateUser(user.uid, { name: name.trim(), phone: phone.trim(), savedAddresses: addresses }); await refreshProfile(); toast.success("Account settings saved."); } catch { toast.error("Could not save account settings."); } finally { setSaving(false); } };
  const addAddress = () => { if (!address.trim()) return; setAddresses((items) => [...items, address.trim()].slice(0, 10)); setAddress(""); };
  const sendReset = async () => { try { await resetPassword(user.email); toast.success("Password reset email sent."); } catch (e) { toast.error(e.message || "Could not send reset email."); } };
  return <div className="min-h-screen"><Navbar /><main className="mx-auto max-w-2xl px-4 py-10"><div className="surface p-6 sm:p-8"><h1 className="text-3xl font-extrabold">Account settings</h1><p className="mt-2 text-sm text-muted">Manage your profile and saved service addresses.</p><form onSubmit={save} className="mt-6 space-y-4"><label className="block text-sm font-semibold">Full name<input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></label><label className="block text-sm font-semibold">Phone number<input className="field mt-1" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} /></label><label className="block text-sm font-semibold">Email address<input className="field mt-1 opacity-70" value={user.email || ""} readOnly /></label><section className="rounded-xl border border-line p-4"><h2 className="font-bold">Saved addresses</h2><div className="mt-3 flex gap-2"><input className="field min-w-0 flex-1" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, area" /><button type="button" className="btn btn-outline btn-sm" onClick={addAddress}>Add</button></div>{addresses.map((item, index) => <div key={`${item}-${index}`} className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-paper p-2 text-sm"><span>{item}</span><button type="button" onClick={() => setAddresses((items) => items.filter((_, i) => i !== index))} className="text-xs font-bold text-bad">Remove</button></div>)}</section><button className="btn btn-primary w-full" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></form><div className="mt-6 border-t border-line pt-5"><h2 className="font-bold">Password & security</h2><p className="mt-1 text-sm text-muted">Send a password reset link to your account email.</p><button onClick={sendReset} className="btn btn-outline mt-3">Send password reset email</button></div></div></main></div>;
}
