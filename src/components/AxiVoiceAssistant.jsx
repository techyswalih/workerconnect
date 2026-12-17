import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaVolumeUp } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { parseCommand } from "../utils/axiCommands";

function speakAxi(message) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  window.speechSynthesis.cancel();
  const utterance = new window.SpeechSynthesisUtterance(message);
  utterance.lang = navigator.language || "en-IN";
  window.speechSynthesis.speak(utterance);
}

/** Hands-free Axi wake-word assistant. The browser may ask for microphone
 * permission on first use; the orb only appears after the wake phrase. */
export default function AxiVoiceAssistant() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState("Listening for Hello Axi");
  const [heard, setHeard] = useState("");
  const [problem, setProblem] = useState("");
  const recognitionRef = useRef(null);
  const runningRef = useRef(false);
  const activeRef = useRef(false);
  const busyRef = useRef(false);
  const lastHandledRef = useRef("");
  const hideTimerRef = useRef(null);
  const restartTimerRef = useRef(null);

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setProblem("Axi voice wake-up needs a browser with speech recognition, such as Chrome or Edge.");
      return undefined;
    }

    // Ask for microphone permission after authentication. A browser may still
    // require a site-level permission decision; there is deliberately no voice button.

    let cancelled = false;
    let permissionStream = null;
    const recognition = new SpeechRec();
    recognition.lang = navigator.language || "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    const resumeWakeListening = () => {
      if (!runningRef.current) return;
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = window.setTimeout(() => {
        try { recognition.start(); } catch { /* already starting */ }
      }, 250);
    };

    const hideOrb = () => {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        activeRef.current = false;
        busyRef.current = false;
        setStatus("Listening for Hello Axi");
      }, 1200);
    };

    const handleCommand = (spoken) => {
      const text = spoken.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
      if (!text || text === lastHandledRef.current || busyRef.current) return;
      lastHandledRef.current = text;
      busyRef.current = true;
      setHeard(spoken);
      setStatus("Working on it…");

      const tradeMatch = text.match(/\b(electrician|plumber|carpenter|painter|cleaner|mechanic|ac technician|technician|worker|helper|gardener|mason|welder|tailor)\b/);
      const intent = /\b(book|hire|find|get|need|want|nearest|nearby)\b/.test(text) && Boolean(tradeMatch);
      if (intent) {
        const trade = tradeMatch[1].trim();
        const reply = `Showing nearby ${trade} workers. Choose one and confirm the booking to continue.`;
        setStatus(reply);
        speakAxi(reply);
        navigate(`/workers?q=${encodeURIComponent(trade)}&sort=nearest`);
        hideOrb();
        return;
      }

      let command = parseCommand(text, { user, role });
      if (!command && !/^(?:open|go|show|take|navigate|visit|launch|bring|switch|head|jump)\b/.test(text)) {
        command = parseCommand(`open ${text}`, { user, role });
      }
      if (command) {
        setStatus(command.reply || "Opening page…");
        speakAxi(command.reply || "Opening page.");
        if (command.mentor) window.dispatchEvent(new CustomEvent("axi:open-mentor"));
        else if (command.to) navigate(command.to);
        hideOrb();
        return;
      }

      // Anything not recognized as a direct page command is sent to Axi chat,
      // which can answer general questions and use its existing site-help logic.
      setStatus("Asking Axi…");
      window.dispatchEvent(new CustomEvent("axi:ask", { detail: { text: spoken, voice: true } }));
      hideOrb();
    };

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const phrase = result?.[0]?.transcript?.trim();
        if (!phrase) continue;
        const normalized = phrase.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
        const wakeMatch = normalized.match(/\b(?:hello|hey|hi)\s+axi\b/);
        if (!activeRef.current && wakeMatch) {
          window.clearTimeout(hideTimerRef.current);
          activeRef.current = true;
          busyRef.current = false;
          lastHandledRef.current = "";
          setVisible(true);
          setHeard(phrase);
          const afterWake = normalized.slice(wakeMatch.index + wakeMatch[0].length).trim();
          setStatus(afterWake ? "Listening to your command…" : "Yes? Tell me what to do.");
          if (afterWake && result.isFinal) handleCommand(afterWake);
          continue;
        }
        if (activeRef.current && !busyRef.current && result.isFinal) {
          if (/^(?:hello|hey|hi)?\s*axi\s*$/i.test(normalized)) {
            setStatus("Yes? Tell me what to do.");
            continue;
          }
          handleCommand(phrase);
          return;
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        runningRef.current = false;
        setProblem("Microphone permission is blocked. Allow microphone access for this site in your browser settings, then reload.");
      } else if (event.error === "audio-capture") {
        setProblem("A microphone could not be found. Connect or enable a microphone and reload.");
      }
    };
    recognition.onend = resumeWakeListening;

    const startAfterPermission = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setProblem("Axi needs microphone permission. Please allow microphone access in your browser site settings.");
          return;
        }
        permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          permissionStream.getTracks().forEach((track) => track.stop());
          return;
        }
        // Permission is now granted; SpeechRecognition manages its own mic session.
        permissionStream.getTracks().forEach((track) => track.stop());
        permissionStream = null;
        setProblem("");
        runningRef.current = true;
        try { recognition.start(); }
        catch { setProblem("Axi couldn't start listening. Allow microphone access and reload the website."); }
      } catch (error) {
        if (error?.name === "NotAllowedError" || error?.name === "SecurityError") {
          setProblem("Microphone permission was blocked. Allow microphone access for WorkerConnect in your browser site settings, then reload.");
        } else {
          setProblem("Axi couldn't access a microphone. Check that a microphone is connected and enabled.");
        }
      }
    };
    void startAfterPermission();

    return () => {
      cancelled = true;
      runningRef.current = false;
      window.clearTimeout(hideTimerRef.current);
      window.clearTimeout(restartTimerRef.current);
      if (permissionStream) permissionStream.getTracks().forEach((track) => track.stop());
      try { recognition.stop(); } catch { /* already stopped */ }
      window.speechSynthesis?.cancel();
    };
  }, [navigate, user?.uid, role]);

  return (
    <>
      {visible && (
        <div className="axi-wake-overlay" aria-live="polite" role="status" aria-label="Axi voice assistant">
          <div className="axi-wake-orb axi-orb-active" aria-hidden="true">
            <span className="axi-wake-core"><span className="axi-logo-text">AXI</span></span>
            <span className="axi-orb-ring axi-ring-one" />
            <span className="axi-orb-ring axi-ring-two" />
          </div>
          <div className="axi-wake-caption">
            <strong>Axi</strong>
            <span>{status}</span>
            {heard && <small>“{heard}”</small>}
          </div>
        </div>
      )}
      {problem && <div className="axi-voice-permission-note" role="status">Axi: {problem}</div>}
    </>
  );
}
