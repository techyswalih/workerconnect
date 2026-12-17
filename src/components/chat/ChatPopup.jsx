import { useEffect, useState } from "react";
import { FaComments, FaPaperPlane, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { useRegion } from "../../context/RegionContext";
import { listenMessages, openConversation, sendMessage } from "../../services/messagesService";

export default function ChatPopup({ booking, role, onClose }) {
  const { user } = useAuth();
  const { time } = useRegion();
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [opening, setOpening] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOpening(true);
    setConversationId(null);
    setMessages([]);

    const otherUid = role === "worker" ? booking?.customerId : booking?.workerUid;
    if (!booking?.id || !user?.uid || !otherUid) {
      setOpening(false);
      toast.error("This booking is missing messaging details.");
      return undefined;
    }

    openConversation({ bookingId: booking.id, currentUid: user.uid, otherUid })
      .then((id) => {
        if (!cancelled) setConversationId(id);
      })
      .catch((error) => {
        console.error("Could not open booking conversation:", error);
        if (!cancelled) {
          toast.error(error.code === "permission-denied"
            ? "Messaging was blocked. Check that the latest Firestore rules are published."
            : "Couldn't open this conversation.");
        }
      })
      .finally(() => {
        if (!cancelled) setOpening(false);
      });

    return () => { cancelled = true; };
  }, [booking?.id, booking?.customerId, booking?.workerUid, role, user?.uid]);

  useEffect(() => {
    if (!conversationId) return undefined;
    return listenMessages(conversationId, setMessages, (error) => {
      console.error("Message listener failed:", error);
      toast.error("Couldn't receive messages. Check Firestore rules.");
    });
  }, [conversationId]);

  const submit = async (event) => {
    event.preventDefault();
    if (!draft.trim() || !conversationId || sending) return;
    setSending(true);
    try {
      await sendMessage(conversationId, user.uid, draft);
      setDraft("");
    } catch (error) {
      console.error("Message send failed:", error);
      toast.error(error.code === "permission-denied"
        ? "Firebase denied this message. Publish the latest Firestore rules."
        : "Message couldn't be sent.");
    } finally {
      setSending(false);
    }
  };

  const contactName = role === "worker"
    ? booking?.customerName || "Customer"
    : booking?.workerName || "Worker";

  return (
    <section
      className="fixed bottom-4 right-4 z-[100] animate-[popIn_.2s_ease-out] flex h-[min(520px,calc(100dvh-2rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#2A2A32] bg-[#111111] text-[#00F0FF] shadow-2xl"
      role="dialog"
      aria-label={`Chat with ${contactName}`}
    >
      <header className="flex items-center gap-3 border-b border-[#2A2A32] bg-[#0E0E11] px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#00F0FF] text-black"><FaComments /></span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-lg font-extrabold text-3d-sm">{contactName}</h2>
          <p className="text-xs text-[#38BDF8]">Private booking chat</p>
        </div>
        <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-[#00F0FF] hover:bg-[#2A2A32]" aria-label="Close chat">
          <FaTimes />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {opening ? (
          <p className="py-8 text-center text-sm text-[#38BDF8]">Opening conversation…</p>
        ) : !conversationId ? (
          <p className="py-8 text-center text-sm text-[#38BDF8]">The conversation couldn't be opened.</p>
        ) : messages.length ? messages.map((message) => (
          <div key={message.id} className={`flex ${message.senderId === user?.uid ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.senderId === user?.uid ? "bg-[#00F0FF] text-black" : "bg-[#0E0E11] text-[#00F0FF]"}`}>
              <p className="whitespace-pre-wrap break-words">{message.text}</p>
              <p className="mt-1 text-right text-[10px] text-[#38BDF8]">
                {(message.createdAt?.toDate ? time(message.createdAt.toDate()) : "") || "Sending…"}
              </p>
            </div>
          </div>
        )) : (
          <p className="py-8 text-center text-sm text-[#38BDF8]">No messages yet. Send the first message.</p>
        )}
      </div>

      <form onSubmit={submit} className="flex gap-2 border-t border-[#2A2A32] bg-[#0E0E11] p-3">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={4000}
          disabled={!conversationId || opening || sending}
          placeholder="Write a message…"
          aria-label="Write a message"
          className="min-w-0 flex-1 rounded-xl border border-[#2A2A32] bg-black px-3 py-2 text-sm text-[#00F0FF] outline-none placeholder:text-[#7a6428] focus:border-[#00F0FF]"
        />
        <button
          type="submit"
          disabled={!conversationId || opening || sending || !draft.trim()}
          aria-label="Send message"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#00F0FF] text-black hover:bg-[#67E8F9] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FaPaperPlane />
        </button>
      </form>
    </section>
  );
}
