import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, doc, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { FaTimes } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { db } from "../services/firebase";
import { getConversationId } from "../services/messagesService";
import { listenCustomerBookings, listenWorkerBookings } from "../services/bookingService";
import { playChime, showSystemNotification } from "../utils/alerts";
import { openChats } from "../utils/openChats";

const SHOW_MS = 8000;

const readSeen = (key) => {
  try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; }
};
const writeSeen = (key, value) => {
  try { localStorage.setItem(key, String(value)); } catch { /* storage unavailable */ }
};

/**
 * Watches the chats of the signed-in customer or worker on every page, and pops
 * up a notification when the other person sends a message.
 */
export default function MessagePopups() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [popups, setPopups] = useState([]);
  const uid = user?.uid;
  const active = !!uid && (role === "customer" || role === "worker");

  // Browsers only allow the permission question after a tap or click.
  useEffect(() => {
    if (!active || !("Notification" in window) || Notification.permission !== "default") return;
    const ask = () => Notification.requestPermission();
    window.addEventListener("pointerdown", ask, { once: true });
    return () => window.removeEventListener("pointerdown", ask);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const watchers = new Map(); // bookingId -> stop function
    const timers = new Set();
    const dashboard = role === "worker" ? "/worker-dashboard" : "/customer-dashboard";

    const dismiss = (id) => setPopups((list) => list.filter((p) => p.id !== id));

    const announce = (booking, message) => {
      if (openChats.has(booking.id) && !document.hidden) return;
      const from = role === "worker" ? booking.customerName || "Customer" : booking.workerName || "Worker";
      const popup = { id: message.id, bookingId: booking.id, from, text: message.text, url: `${dashboard}?chat=${booking.id}` };
      setPopups((list) => [...list.filter((p) => p.id !== popup.id), popup].slice(-3));
      timers.add(setTimeout(() => dismiss(popup.id), SHOW_MS));
      playChime();
      navigator.vibrate?.(120);
      if (document.hidden) showSystemNotification(`New message from ${from}`, popup.text, booking.id, popup.url);
    };

    const watch = (booking) => {
      const otherUid = role === "worker" ? booking.customerId : booking.workerUid;
      if (!otherUid) return;
      const conversationId = getConversationId(booking.id, uid, otherUid);
      const seenKey = `wc:lastMessage:${uid}:${conversationId}`;
      let stopMessages = null;
      let existedAtStart = null;

      const listen = () => {
        let first = true;
        const latest = query(collection(db, "conversations", conversationId, "messages"), orderBy("createdAt", "desc"), limit(10));
        stopMessages = onSnapshot(latest, (snap) => {
          const seen = readSeen(seenKey);
          // On the first load, only announce what arrived since this device last looked.
          const skipHistory = first && !seen && existedAtStart;
          first = false;
          const fresh = snap.docs
            .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))
            .filter((m) => (m.createdAt?.toMillis?.() || 0) > seen)
            .reverse();
          if (!fresh.length) return;
          writeSeen(seenKey, fresh[fresh.length - 1].createdAt.toMillis());
          if (!skipHistory) fresh.filter((m) => m.senderId !== uid).slice(-3).forEach((m) => announce(booking, m));
        }, (error) => console.warn("Message alerts unavailable:", error.code));
      };

      // The conversation is created when someone first opens the chat, so wait for it.
      const stopConversation = onSnapshot(doc(db, "conversations", conversationId), (snap) => {
        if (snap.metadata.fromCache && !snap.exists()) return;
        if (existedAtStart === null) existedAtStart = snap.exists();
        if (snap.exists() && !stopMessages) listen();
      }, (error) => {
        console.warn("Message alerts unavailable:", error.code);
        watchers.delete(booking.id); // try again on the next booking update
      });

      watchers.set(booking.id, () => {
        stopConversation();
        stopMessages?.();
      });
    };

    const listenBookings = role === "worker" ? listenWorkerBookings : listenCustomerBookings;
    const stopBookings = listenBookings(uid, (bookings) => {
      const chatting = bookings.filter((b) => ["accepted", "started"].includes(b.status));
      watchers.forEach((stop, id) => {
        if (!chatting.some((b) => b.id === id)) {
          stop();
          watchers.delete(id);
        }
      });
      chatting.filter((b) => !watchers.has(b.id)).forEach(watch);
    }, () => {});

    return () => {
      stopBookings();
      watchers.forEach((stop) => stop());
      timers.forEach(clearTimeout);
      setPopups([]);
    };
  }, [active, uid, role]);

  const close = (id) => setPopups((list) => list.filter((p) => p.id !== id));

  return (
    <div className="msg-stack" aria-live="polite">
      {popups.map((p) => (
        <div key={p.id} className="msg-pop slab">
          <span className="coin3d shrink-0" style={{ "--s": "40px", animation: "none" }} aria-hidden="true">{p.from.charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-on-surface">New message from {p.from}</p>
            <p className="line-clamp-2 break-words text-sm text-on-surface-variant">{p.text}</p>
            <button type="button" className="btn btn-primary btn-sm mt-2" onClick={() => { close(p.id); navigate(p.url); }}>Reply</button>
          </div>
          <button type="button" className="grid h-8 w-8 shrink-0 place-items-center text-on-surface" aria-label="Dismiss notification" onClick={() => close(p.id)}>
            <FaTimes />
          </button>
        </div>
      ))}
    </div>
  );
}
