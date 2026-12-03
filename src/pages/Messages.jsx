import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaComments, FaPaperPlane } from "react-icons/fa";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { listenCustomerBookings, listenWorkerBookings } from "../services/bookingService";
import { listenMessages, openConversation, sendMessage } from "../services/messagesService";

export default function Messages() {
  const { user, role } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedBookingId = searchParams.get("bookingId");
  const autoOpenedBooking = useRef(null);
  const [bookings, setBookings] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [contact, setContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    const listen = role === "worker" ? listenWorkerBookings : listenCustomerBookings;
    return listen(user.uid, (rows) => { setBookings(rows); setLoading(false); }, () => {
      toast.error("Couldn't load your bookings.");
      setLoading(false);
    });
  }, [user, role]);

  useEffect(() => {
    if (!conversationId) return undefined;
    return listenMessages(conversationId, setMessages, () => toast.error("Couldn't load messages. Check Firestore rules."));
  }, [conversationId]);

  const contacts = useMemo(() => bookings.filter((booking) => {
    if (!["accepted", "started"].includes(booking.status)) return false;
    const uid = role === "worker" ? booking.customerId : booking.workerUid;
    return Boolean(uid && uid !== user?.uid);
  }), [bookings, role, user]);

  const chooseContact = useCallback(async (booking) => {
    const otherUid = role === "worker" ? booking.customerId : booking.workerUid;
    const otherName = role === "worker" ? booking.customerName : booking.workerName;
    try {
      const id = await openConversation({ bookingId: booking.id, currentUid: user.uid, otherUid });
      setMessages([]);
      setConversationId(id);
      setContact({ name: otherName || "Contact", booking });
    } catch (error) {
      console.error(error);
      toast.error(error.code === "permission-denied" ? "Messaging is blocked by Firestore rules. Publish the updated rules." : "Couldn't open this conversation.");
    }
  }, [role, user]);

  // When either dashboard opens a booking-specific link, select the same thread
  // automatically so both the customer and worker land in the message area.
  useEffect(() => {
    if (loading || !requestedBookingId || autoOpenedBooking.current === requestedBookingId) return;
    const booking = contacts.find((item) => item.id === requestedBookingId);
    if (!booking) return;
    autoOpenedBooking.current = requestedBookingId;
    chooseContact(booking);
  }, [loading, requestedBookingId, contacts, chooseContact]);

  const submit = async (event) => {
    event.preventDefault();
    if (!draft.trim() || !conversationId) return;
    setSending(true);
    try {
      await sendMessage(conversationId, user.uid, draft);
      setDraft("");
    } catch (error) {
      console.error(error);
      toast.error("Message couldn't be sent.");
    } finally { setSending(false); }
  };

  return (
    <div className="min-h-screen"><Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-gold-400">Private communication</p><h1 className="mt-2 text-3xl font-extrabold">Messages</h1><p className="mt-2 text-muted">Chat privately with people connected to your bookings.</p></header>
        <div className="grid min-h-[560px] min-w-0 overflow-hidden rounded-2xl border border-line bg-paper shadow-float md:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
          <aside className="border-b border-line p-3 md:border-b-0 md:border-r">
            <h2 className="px-2 py-2 font-bold">Booking contacts</h2>
            {loading ? <p className="p-3 text-sm text-muted">Loading contacts…</p> : contacts.length ? contacts.map((booking) => {
              const name = role === "worker" ? booking.customerName : booking.workerName;
              const peer = role === "worker" ? booking.customerId : booking.workerUid;
              return <button key={`${booking.id}-${peer}`} type="button" onClick={() => chooseContact(booking)} className="mb-2 flex w-full items-start gap-3 rounded-xl border border-line p-3 text-left hover:border-gold-400">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lagoon-700 text-white"><FaComments /></span>
                <span className="min-w-0"><span className="block truncate font-bold">{name || "Booking contact"}</span><span className="block truncate text-xs text-muted">{booking.workDescription || "Booking conversation"} · {booking.scheduledDate || "Accepted booking"}</span></span>
              </button>;
            }) : <div className="p-4 text-sm text-muted"><p>No accepted bookings yet. Messaging becomes available after a worker accepts your request.</p><Link to={role === "worker" ? "/worker-dashboard" : "/customer-dashboard"} className="btn btn-soft btn-sm mt-3">View bookings</Link></div>}
          </aside>
          <section className="flex min-h-[500px] min-w-0 flex-col">
            {contact ? <>
              <div className="border-b border-line p-4"><p className="font-bold">{contact.name}</p><p className="text-xs text-muted">Private booking conversation</p></div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.length ? messages.map((message) => <div key={message.id} className={`flex ${message.senderId === user.uid ? "justify-end" : "justify-start"}`}><div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${message.senderId === user.uid ? "bg-lagoon-700 text-white" : "border border-line bg-plum-900 text-white"}`}><p className="whitespace-pre-wrap break-words">{message.text}</p><p className="mt-1 text-right text-[10px] opacity-70">{message.createdAt?.toDate?.().toLocaleString("en-IN") || "Sending…"}</p></div></div>) : <p className="py-10 text-center text-sm text-muted">Start the conversation with a message.</p>}
              </div>
              <form onSubmit={submit} className="flex gap-2 border-t border-line p-3"><input className="field min-w-0 flex-1" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={4000} placeholder="Write a message…" aria-label="Message" /><button className="btn btn-gold" disabled={sending || !draft.trim()} aria-label="Send message"><FaPaperPlane /></button></form>
            </> : <div className="grid flex-1 place-items-center p-8 text-center"><div><FaComments className="mx-auto text-4xl text-gold-400" /><h2 className="mt-4 text-xl font-bold">Choose a booking contact</h2><p className="mt-2 max-w-sm text-sm text-muted">Select a customer or worker from the list to open a private conversation.</p></div></div>}
          </section>
        </div>
      </main>
    </div>
  );
}
