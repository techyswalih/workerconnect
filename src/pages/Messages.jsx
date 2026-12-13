import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { FaPaperPlane, FaComments } from "react-icons/fa";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { db } from "../services/firebase";
import { getConversationId, listenMessages, sendMessage } from "../services/messagesService";
import { listenCustomerBookings, listenWorkerBookings } from "../services/bookingService";

export default function Messages() {
  const { user, role } = useAuth();
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user || !["customer", "worker"].includes(role)) return;
    const listen = role === "worker" ? listenWorkerBookings : listenCustomerBookings;
    return listen(user.uid, async bookings => {
      const activeBookings = bookings.filter(b => ["accepted", "started"].includes(b.status));
      try {
        const found = await Promise.all(activeBookings.map(async booking => {
          const otherUid = role === "worker" ? booking.customerId : booking.workerUid;
          const id = getConversationId(booking.id, user.uid, otherUid);
          const snap = await getDoc(doc(db, "conversations", id));
          return snap.exists() ? { id: snap.id, ...snap.data() } : null;
        }));
        const rows = found.filter(Boolean).sort((a,b) => (b.lastMessageAt?.toMillis?.() || 0) - (a.lastMessageAt?.toMillis?.() || 0));
        setThreads(rows);
        setActiveId(current => current && rows.some(r => r.id === current) ? current : (rows[0]?.id || ""));
      } catch { toast.error("Couldn't load conversations. Check your Firestore rules."); }
    }, () => toast.error("Couldn't load bookings for messaging."));
  }, [user, role]);

  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    return listenMessages(activeId, setMessages, () => toast.error("Couldn't load messages."));
  }, [activeId]);

  const active = useMemo(() => threads.find(t => t.id === activeId), [threads, activeId]);
  const submit = async e => {
    e.preventDefault();
    if (!draft.trim() || !activeId) return;
    setSending(true);
    try { await sendMessage(activeId, user.uid, draft); setDraft(""); }
    catch (err) { toast.error(err.message || "Message could not be sent."); }
    finally { setSending(false); }
  };

  return <div className="min-h-screen wc-app"><Navbar /><main className="wc-page">
    <div className="wc-heading"><span className="wc-eyebrow">SECURE BOOKING CHANNELS</span><h1>Messaging Centre</h1><p>Talk directly with the customer or worker connected to your booking.</p></div>
    <section className="wc-chat-layout">
      <aside className="wc-panel wc-thread-list"><h2>Conversations <span>{threads.length}</span></h2>
        {threads.length ? threads.map(t => <button key={t.id} className={`wc-thread ${activeId===t.id?"active":""}`} onClick={()=>setActiveId(t.id)}><b>Booking {t.bookingId?.slice(0,8) || "channel"}</b><small>{t.lastMessage || "No messages yet"}</small></button>) : <div className="wc-empty"><FaComments/><b>No conversations yet</b><p>Messaging becomes available when a booking conversation is opened.</p></div>}
      </aside>
      <section className="wc-panel wc-chat-window"><div className="wc-chat-top"><div><span className="wc-live-dot"/> <b>{active ? `Booking ${active.bookingId?.slice(0,8) || "conversation"}` : "Choose a conversation"}</b></div><small>Private booking chat</small></div>
        <div className="wc-message-list">{messages.map(m=><div key={m.id} className={`wc-message ${m.senderId===user.uid?"mine":"theirs"}`}><p>{m.text}</p><small>{m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString() : "Sending…"}</small></div>)}{active && !messages.length && <div className="wc-empty">Start the conversation for this booking.</div>}{!active && <div className="wc-empty">Select a booking conversation to view messages.</div>}</div>
        <form className="wc-compose" onSubmit={submit}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Write a message…" maxLength={4000} disabled={!activeId}/><button className="wc-3d-button" disabled={!activeId || !draft.trim() || sending}><FaPaperPlane/> Send</button></form>
      </section>
    </section>
  </main></div>;
}
