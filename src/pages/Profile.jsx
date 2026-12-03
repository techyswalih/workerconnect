import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import { useAuth } from "../context/AuthContext";
import { updateUser } from "../services/firestore";
import { getWorkerDocByUid, updateWorkerProfile } from "../services/workerService";
import { useRegion } from "../context/RegionContext";
import ProfilePhotoPicker from "../components/ProfilePhotoPicker";

export default function Profile() {
  const { user, profile, role, refreshProfile } = useAuth();
  const { money, toStored } = useRegion();
  const [worker, setWorker] = useState(null);
  const [form, setForm] = useState({ name: profile?.name || "", phone: profile?.phone || "", about: "", charge: "" });
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState(profile?.photo || user?.photoURL || "");
  const [loading, setLoading] = useState(role === "worker");
  useEffect(() => {
    let active = true;
    if (role === "worker") getWorkerDocByUid(user.uid).then((data) => {
      if (!active) return;
      setWorker(data);
      setPhoto(data?.photo || profile?.photo || user?.photoURL || "");
      setForm((v) => ({ ...v, name: profile?.name || data?.name || "", phone: profile?.phone || data?.phone || "", about: data?.about || "", charge: data?.charge ?? "" }));
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => { active = false; };
  }, [role, user?.uid, profile?.name, profile?.phone]);
  const change = (key) => (event) => setForm((v) => ({ ...v, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return toast.error("Enter your name.");
    setSaving(true);
    try {
      await updateUser(user.uid, { name: form.name.trim(), phone: form.phone.trim(), photo: photo || "" });
      if (role === "worker" && worker?.id) {
        const data = { name: form.name.trim(), phone: form.phone.trim(), about: form.about.trim() };
        if (form.charge !== "") {
          const charge = toStored(form.charge);
          if (!(charge > 0) || charge > 1000000) throw new Error("Enter a valid daily rate.");
          data.charge = charge;
        }
        data.photo = photo || "";
        await updateWorkerProfile(worker.id, data);
        setWorker((old) => ({ ...old, ...data }));
      }
      await refreshProfile();
      toast.success("Your profile has been updated.");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Couldn't update your profile. Please try again.");
    } finally { setSaving(false); }
  };
  return <><Navbar /><main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <section className="surface p-5 sm:p-8">
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={profile?.name || user?.email} profession={worker?.profession} size={68} />
        <div><p className="text-xs font-bold uppercase tracking-wider text-muted">{role || "Account"} profile</p><h1 className="font-display text-2xl font-extrabold">Your profile</h1><p className="text-sm text-muted">{user?.email}</p></div>
      </div>
      {loading ? <p className="text-sm text-muted">Loading your worker details…</p> : <form onSubmit={submit} className="space-y-4">
        <ProfilePhotoPicker name={form.name} profession={worker?.profession} value={photo} disabled={saving} onChange={async (next) => { setPhoto(next || ""); try { await updateUser(user.uid, { photo: next || "" }); if (worker?.id) await updateWorkerProfile(worker.id, { photo: next || "" }); await refreshProfile(); toast.success("Profile photo updated."); } catch (e) { toast.error("Could not save profile photo."); } }} />
        <label className="block text-sm font-semibold">Full name<input className="field mt-1" value={form.name} onChange={change("name")} required maxLength={80} /></label>
        <label className="block text-sm font-semibold">Phone number<input className="field mt-1" value={form.phone} onChange={change("phone")} maxLength={20} /></label>
        {role === "worker" && <>
          <label className="block text-sm font-semibold">About your work<textarea className="field mt-1 min-h-28" value={form.about} onChange={change("about")} maxLength={1000} /></label>
          <label className="block text-sm font-semibold">Daily rate<input className="field mt-1" type="number" min="1" step="1" value={form.charge} onChange={change("charge")} /><span className="mt-1 block text-xs text-muted">Your listed reference rate: {form.charge ? money(toStored(form.charge)) : "Not set"} per day. Booking prices remain negotiable.</span></label>
        </>}
        <div className="flex flex-wrap gap-3 pt-2"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><a className="btn btn-outline" href={role === "worker" ? "/worker-dashboard" : "/customer-dashboard"}>Back to dashboard</a></div>
      </form>}
    </section>
    <p className="mt-4 text-xs leading-relaxed text-muted">For account security, your email address and account type cannot be changed here. Contact support if either needs correction.</p>
  </main></>;
}
