import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import ProfilePhotoPicker from "./ProfilePhotoPicker";
import { getWorkerDocByUid, updateWorkerPhoto } from "../services/workerService";

/** Lets an existing worker add or change the face photo customers see. Saves as soon as it changes. */
export default function ProfilePhotoCard({ uid, name }) {
  const [worker, setWorker] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    getWorkerDocByUid(uid)
      .then((w) => {
        if (!alive || !w) return;
        setWorker(w);
        setPhoto(w.photo || null);
      })
      .catch((err) => console.error("Couldn't load worker profile:", err));
    return () => {
      alive = false;
    };
  }, [uid]);

  if (!worker) return null;

  const change = async (next) => {
    const before = photo;
    setPhoto(next);
    setSaving(true);
    try {
      await updateWorkerPhoto(worker.id, next);
      toast.success(next ? "Profile photo saved." : "Profile photo removed.");
    } catch (err) {
      console.error(err);
      setPhoto(before);
      toast.error("Couldn't save your photo. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface p-4" aria-label="Your profile photo">
      <ProfilePhotoPicker name={name || worker.name} profession={worker.profession} value={photo} onChange={change} disabled={saving} />
    </section>
  );
}
