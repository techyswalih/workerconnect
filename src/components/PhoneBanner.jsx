import { useState } from "react";
import toast from "react-hot-toast";
import { FaPhone } from "react-icons/fa";

import { Spinner } from "./Loader";
import { useRegion } from "../context/RegionContext";
import { updateUser } from "../services/firestore";

/** Google sign-in gives us a name and email but no phone: ask for it once. */
export default function PhoneBanner({ uid, onSaved }) {
  const { phone: toPhone, region } = useRegion();
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 7) {
      toast.error("Enter a valid phone number.");
      return;
    }
    setSaving(true);
    try {
      await updateUser(uid, { phone: toPhone(phone) });
      await onSaved();
      toast.success("Phone number saved.");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save your number. Try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="rounded-2xl border border-gold-300 bg-gold-300/25 p-4">
      <p className="text-sm font-bold text-ink">Add your phone number</p>
      <p className="mt-0.5 text-sm text-muted">Workers you book use it to reach you about the job.</p>
      <div className="mt-3 flex gap-2">
        <div className="relative flex-1">
          <FaPhone aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
          <input
            type="tel"
            autoComplete="tel"
            aria-label="Phone number"
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="field pl-10"
          />
        </div>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving && <Spinner />} Save
        </button>
      </div>
    </form>
  );
}
