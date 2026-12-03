import { useEffect, useState } from "react";
import { FaBell, FaCheck } from "react-icons/fa";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { listenNotifications, markNotificationRead } from "../services/notificationService";

export default function Notifications() {
  const { user } = useAuth();
  const { dateTime } = useRegion();
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!user) return undefined;
    return listenNotifications(user.uid, setItems, () => toast.error("Couldn't load notifications."));
  }, [user]);
  const markRead = async (item) => {
    if (item.read) return;
    try { await markNotificationRead(item.id); }
    catch { toast.error("Couldn't update this notification."); }
  };
  return <div className="min-h-screen"><Navbar /><main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-gold-400">Updates</p><h1 className="mt-2 text-3xl font-extrabold">Notifications</h1><p className="mt-2 text-muted">Booking activity and important updates.</p>
    <div className="mt-6 space-y-3">{items.length ? items.map((item) => <button key={item.id} type="button" onClick={() => markRead(item)} className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left ${item.read ? "border-line bg-paper" : "border-gold-400/60 bg-lagoon-50"}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lagoon-700 text-white"><FaBell /></span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-bold">{item.title}{!item.read && <span className="h-2 w-2 rounded-full bg-gold-400" />}</span><span className="mt-1 block text-sm text-muted">{item.body}</span><span className="mt-2 block text-xs text-muted">{item.createdAt?.toDate ? dateTime(item.createdAt.toDate()) : "Just now"}</span></span>{item.read && <FaCheck className="mt-2 text-ok" />}</button>) : <div className="surface p-8 text-center"><FaBell className="mx-auto text-3xl text-gold-400" /><h2 className="mt-3 text-lg font-bold">You're all caught up</h2><p className="mt-1 text-sm text-muted">Booking notifications will appear here.</p></div>}</div>
  </main></div>;
}
