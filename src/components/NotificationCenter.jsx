import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { listenNotifications, markAllNotificationsRead, markNotificationRead } from "../services/collaborationService";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContextBase";
import toast from "react-hot-toast";

export default function NotificationCenter() {
  const { user, role } = useAuth();
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => user ? listenNotifications(user.uid, setItems, () => toast.error("Notifications could not be loaded.")) : undefined, [user]);
  const unread = items.filter((item) => !item.read).length;
  const readAll = async () => { try { await markAllNotificationsRead(items); } catch { toast.error("Couldn't update notifications."); } };
  return <div className="relative">
    <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-white/5 text-ink hover:bg-white/10" aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen((v) => !v)}><FaBell />{unread > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-coral-500 px-1 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}</button>
    {open && <section className="absolute right-0 z-[90] mt-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-[#21101a] shadow-float"><header className="flex items-center justify-between border-b border-line p-3"><b>{t("notificationTitle")}</b><button onClick={readAll} className="text-xs font-bold text-gold-400">{t("markAllRead")}</button></header><div className="max-h-96 overflow-y-auto">{items.length ? items.map((item) => <button key={item.id} onClick={async () => { try { if (!item.read) await markNotificationRead(item.id); setOpen(false); if (item.bookingId) navigate(item.type === "message" ? `/messages/${item.bookingId}` : role === "worker" ? "/worker-dashboard" : role === "admin" ? "/admin" : "/customer-dashboard"); } catch { toast.error("Couldn't open notification."); } }} className={`block w-full border-b border-line p-3 text-left hover:bg-white/5 ${item.read ? "opacity-70" : "bg-[#351626]"}`}><span className="block text-sm font-bold">{item.type === "booking_accepted" ? t("bookingAccepted") : item.type === "booking_request" ? t("bookingRequest") : item.type === "booking_submitted" ? t("bookingSubmitted") : item.type === "rescheduled" ? t("rescheduled") : item.type === "counteroffer" ? t("counteroffer") : item.type === "cancelled" ? t("bookingCancelled") : item.type === "rejected" ? t("bookingDeclined") : item.type === "message" ? t("newMessage") : item.type === "completed" ? t("jobCompleted") : item.title}</span><span className="mt-1 block text-xs text-muted">{item.body}</span><span className="mt-1 block text-[10px] text-muted">{item.createdAt?.toDate?.().toLocaleString() || "Just now"}</span></button>) : <p className="p-6 text-center text-sm text-muted">{t("noNotifications")}</p>}</div></section>}
  </div>;
}
