import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCommentDots, FaPaperPlane, FaRobot, FaTimes } from "react-icons/fa";
import { httpsCallable } from "firebase/functions";

import MentorForm from "./MentorForm";
import { useAuth } from "../../context/AuthContext";
import { functions } from "../../services/firebase";

let nextId = 1;
const msg = (from, text, actions = []) => ({ id: nextId++, from, text, actions });

/** Floating help assistant, available on every page. */
export default function ChatWidget() {
  const { user, profile, role } = useAuth();
  const navigate = useNavigate();

  const firstName = (profile?.name || "").trim().split(" ")[0];
  const appRole = role === "worker" || role === "customer" ? role : null;
  const greetName = firstName ? ` ${firstName}` : "";

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat"); // chat | mentor
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  // First time it opens, say hello with starter questions for this kind of user.
  const openChat = () => {
    if (messages.length === 0) {
      setMessages([
        msg(
          "bot",
          `Hi${greetName}! I'm Axi, your AI assistant. Ask me about WorkerConnect or general topics like science, technology, learning, travel and everyday questions. What would you like to know?`,
          []
        ),
      ]);
    }
    setOpen(true);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, tab]);

  useEffect(() => {
    if (open && tab === "chat") inputRef.current?.focus();
  }, [open, tab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = async (label) => {
    const nextMessages = [...messages, msg("user", label)];
    setMessages(nextMessages);
    setTyping(true);
    try {
      const axiChat = httpsCallable(functions, "axiChat");
      const history = nextMessages.filter((item, index) => !(index === 0 && item.from === "bot")).slice(-12).map((item) => ({
        role: item.from === "user" ? "user" : "model",
        text: item.text,
      }));
      const result = await axiChat({ messages: history, role: appRole || "visitor" });
      const answer = result.data?.answer;
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Axi returned an empty answer.");
      setMessages((current) => [...current, msg("bot", answer.trim())]);
    } catch (error) {
      console.error("Axi request failed:", error);
      const detail = error.code === "functions/not-found"
        ? "Axi's AI service has not been deployed yet. The site owner must deploy the Firebase Function and configure the Gemini API secret."
        : error.code === "functions/failed-precondition"
          ? "Axi's AI service needs its Gemini API secret configured by the site owner."
          : "I couldn't reach the AI service just now. Please try again in a moment.";
      setMessages((current) => [...current, msg("bot", detail)]);
    } finally {
      setTyping(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || typing) return;
    setText("");
    void ask(value);
  };

  const runAction = (action) => {
    if (action.mentor) return setTab("mentor");
    if (action.to) {
      setOpen(false);
      return navigate(action.to);
    }
    if (action.id) void ask(action.label);
  };

  return (
    <>
      {!open && (
        <button
          onClick={openChat}
          aria-label="Open Axi AI assistant"
          className="btn btn-gold fixed bottom-5 right-5 z-40 h-14 rounded-full px-5 shadow-float"
        >
          <FaCommentDots className="text-xl" aria-hidden="true" />
          <span className="hidden sm:inline">Ask Axi</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Axi AI assistant"
          className="sheet-in fixed inset-x-0 bottom-0 z-50 flex h-[82dvh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-float ring-1 ring-line sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[620px] sm:w-[400px] sm:rounded-3xl"
        >
          <header className="relative overflow-hidden bg-lagoon-800 p-4 text-white">
            <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gold-400/90" />
            <div className="relative flex items-center gap-3">
              <span className="tile3d grid h-11 w-11 place-items-center rounded-2xl bg-gold-400 text-xl text-[#050A18]">
                <FaRobot aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold leading-tight">Axi AI Assistant</p>
                <p className="text-xs text-lagoon-100">General AI assistant · WorkerConnect help</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close help"
                className="grid h-10 w-10 place-items-center rounded-lg hover:bg-lagoon-700"
              >
                <FaTimes />
              </button>
            </div>

            <nav className="relative mt-4 flex gap-1 rounded-xl bg-lagoon-900/60 p-1" aria-label="Help sections">
              {[
                ["chat", "Ask a question"],
                ["mentor", "Contact the mentor"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? "page" : undefined}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition-colors ${
                    tab === id ? "bg-white text-lagoon-900" : "text-lagoon-100 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </header>

          {tab === "mentor" ? (
            <MentorForm name={profile?.name} email={user?.email} role={role === "admin" ? "owner" : appRole} />
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto bg-paper p-4" role="log" aria-live="polite" aria-label="Conversation">
                {messages.map((m) => (
                  <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div className="max-w-[88%]">
                      <p
                        className={`whitespace-pre-line rounded-2xl px-4 py-2.5 text-[0.93rem] leading-relaxed ${
                          m.from === "user"
                            ? "rounded-br-md bg-lagoon-700 text-white"
                            : "rounded-bl-md bg-white text-ink shadow-lift"
                        }`}
                      >
                        {m.text}
                      </p>

                      {m.actions.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {m.actions.map((a) => (
                            <button
                              key={a.label}
                              onClick={() => runAction(a)}
                              className={`btn btn-sm ${a.mentor ? "btn-gold" : "btn-soft"}`}
                            >
                              {a.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {typing && (
                  <div className="flex justify-start" aria-label="Assistant is typing">
                    <span className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-lift">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="live-dot h-2 w-2 rounded-full bg-lagoon-500"
                          style={{ animationDelay: `${i * 0.2}s` }}
                        />
                      ))}
                    </span>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <form onSubmit={submit} className="flex gap-2 border-t border-line bg-white p-3">
                <input
                  ref={inputRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Ask Axi anything…"
                  aria-label="Type your question"
                  className="field"
                  maxLength={300}
                />
                <button type="submit" disabled={!text.trim() || typing} className="btn btn-primary" aria-label="Send">
                  <FaPaperPlane aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
