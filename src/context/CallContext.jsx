import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaMicrophone, FaMicrophoneSlash, FaPhoneAlt, FaPhoneSlash } from "react-icons/fa";

import { useAuth } from "./AuthContext";
import {
  addCandidate, createCall, listenCall, listenCandidates, listenIncomingCalls, saveRecordingPart, updateCall,
} from "../services/callService";

const CallContext = createContext(null);

const NOTICE = "This call is being recorded for training purposes.";

const iceServers = () => {
  const servers = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
  const url = import.meta.env.VITE_TURN_URL;
  if (url) servers.push({ urls: url, username: import.meta.env.VITE_TURN_USER, credential: import.meta.env.VITE_TURN_PASS });
  return servers;
};

const speak = (text) => {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch {
    /* the on-screen notice is always shown too */
  }
};

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * Voice calling between a customer and a worker of the same booking. Numbers stay hidden.
 * Every call is announced ("recorded for training purposes") and recorded by the caller's device;
 * the owner can listen to recordings in the admin area.
 */
export function CallProvider({ children }) {
  const { user, profile, role } = useAuth();
  const [incoming, setIncoming] = useState(null);
  const [call, setCall] = useState(null); // { id, peerName, peerLabel, direction, phase: 'dialing'|'connecting'|'active', startedAt }
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const pcRef = useRef(null);
  const localRef = useRef(null);
  const audioRef = useRef(null);
  const recorderRef = useRef(null);
  const recordingRef = useRef({ index: 0, chain: Promise.resolve(), ctx: null });
  const unsubs = useRef([]);
  const callRef = useRef(null);
  const callIdRef = useRef(null);
  callRef.current = call;

  const canCall = !!user && (role === "customer" || role === "worker");

  const cleanup = useCallback(() => {
    unsubs.current.forEach((u) => u());
    unsubs.current = [];
    try { recorderRef.current?.state !== "inactive" && recorderRef.current?.stop(); } catch { /* already stopped */ }
    recorderRef.current = null;
    try { recordingRef.current.ctx?.close(); } catch { /* ignore */ }
    recordingRef.current.ctx = null;
    localRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    if (audioRef.current) audioRef.current.srcObject = null;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setMuted(false);
  }, []);

  // Incoming calls
  useEffect(() => {
    if (!canCall) return undefined;
    return listenIncomingCalls(user.uid, (list) => setIncoming(list[0] || null));
  }, [canCall, user]);

  // Timer
  useEffect(() => {
    if (call?.phase !== "active") return undefined;
    const t = setInterval(() => setSeconds(Math.round((Date.now() - call.startedAt) / 1000)), 1000);
    return () => clearInterval(t);
  }, [call?.phase, call?.startedAt]);

  // Sends our network candidates and applies the other side's.
  const wireCandidates = (pc, callId, side) => {
    pc.onicecandidate = (e) => e.candidate && addCandidate(callId, side, e.candidate.toJSON()).catch(() => {});
    const queue = []; // candidates that arrive before the remote description is set wait here
    pc.flushCandidates = () => queue.splice(0).forEach((c) => pc.addIceCandidate(c).catch(() => {}));
    unsubs.current.push(
      listenCandidates(callId, (from, cand) => {
        if (from === side) return;
        if (pc.remoteDescription) pc.addIceCandidate(cand).catch(() => {});
        else queue.push(cand);
      })
    );
  };

  const buildPeer = useCallback(async (callId, side) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    localRef.current = stream;
    const pc = new RTCPeerConnection({ iceServers: iceServers() });
    pcRef.current = pc;
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.ontrack = (e) => {
      if (audioRef.current) {
        audioRef.current.srcObject = e.streams[0];
        audioRef.current.play().catch(() => {});
      }
      if (side === "caller") startRecording(callIdRef.current, stream, e.streams[0]);
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") {
        setCall((c) => (c && c.phase !== "active" ? { ...c, phase: "active", startedAt: Date.now() } : c));
      }
      if (["failed", "closed"].includes(pc.connectionState) && callIdRef.current) finish(callIdRef.current, false);
    };
    if (callId) wireCandidates(pc, callId, side);
    return pc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The caller's device records both voices and saves them in small pieces.
  function startRecording(callId, localStream, remoteStream) {
    if (recorderRef.current || typeof MediaRecorder === "undefined") return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const dest = ctx.createMediaStreamDestination();
      ctx.createMediaStreamSource(localStream).connect(dest);
      ctx.createMediaStreamSource(remoteStream).connect(dest);
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const rec = new MediaRecorder(dest.stream, mime ? { mimeType: mime } : undefined);
      recordingRef.current = { index: 0, chain: Promise.resolve(), ctx };
      rec.ondataavailable = (e) => {
        if (!e.data || e.data.size === 0) return;
        const index = recordingRef.current.index++;
        recordingRef.current.chain = recordingRef.current.chain
          .then(() => blobToBase64(e.data))
          .then((b64) => saveRecordingPart(callId, index, b64, rec.mimeType || mime || "audio/webm"))
          .catch((err) => console.warn("Recording part not saved:", err));
      };
      rec.start(5000);
      recorderRef.current = rec;
    } catch (err) {
      console.warn("Recording could not start:", err);
    }
  }

  const finish = useCallback(
    async (callId, notify = true) => {
      const current = callRef.current;
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") {
        await new Promise((resolve) => {
          rec.addEventListener("stop", resolve, { once: true });
          try { rec.stop(); } catch { resolve(); }
        });
        await recordingRef.current.chain;
      }
      const parts = recordingRef.current.index;
      const durationSec = current?.startedAt ? Math.round((Date.now() - current.startedAt) / 1000) : 0;
      try {
        if (notify) await updateCall(callId, { status: "ended", endedAt: new Date(), durationSec, ...(current?.direction === "out" ? { parts } : {}) });
      } catch { /* the other side may have closed it already */ }
      cleanup();
      callIdRef.current = null;
      setCall(null);
      setSeconds(0);
    },
    [cleanup]
  );

  const startCall = useCallback(
    async (booking) => {
      if (!canCall) return;
      if (callRef.current) return toast("You are already on a call.");
      if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") {
        return toast.error("This browser can't make calls. Try Chrome, Edge or Safari.");
      }
      const iAmCustomer = booking.customerId === user.uid;
      const calleeUid = iAmCustomer ? booking.workerUid : booking.customerId;
      const peerName = (iAmCustomer ? booking.workerName : booking.customerName) || (iAmCustomer ? "worker" : "customer");
      speak(NOTICE);
      setCall({ id: null, peerName, peerLabel: iAmCustomer ? "worker" : "customer", direction: "out", phase: "dialing", startedAt: 0 });
      try {
        const pc = await buildPeer(null, "caller");
        const offer = await pc.createOffer(); // not applied yet: we need the call id first so no candidate is lost
        const callId = await createCall({
          booking, callerUid: user.uid, callerName: profile?.name, callerRole: role,
          calleeUid, calleeName: peerName, offer: { type: offer.type, sdp: offer.sdp },
        });
        callIdRef.current = callId;
        wireCandidates(pc, callId, "caller");
        await pc.setLocalDescription(offer);
        unsubs.current.push(
          listenCall(callId, async (data) => {
            if (data.answer && !pc.currentRemoteDescription) {
              await pc.setRemoteDescription(data.answer).catch(() => {});
              pc.flushCandidates?.();
              setCall((c) => (c ? { ...c, phase: "connecting" } : c));
            }
            if (["ended", "declined"].includes(data.status)) {
              if (data.status === "declined") toast(`${peerName} is unavailable right now.`);
              finish(callId, false);
            }
          })
        );
        setCall((c) => (c ? { ...c, id: callId } : c));
        // Nobody picked up in 45 s
        setTimeout(() => {
          if (callRef.current?.id === callId && callRef.current.phase === "dialing") {
            toast(`${peerName} didn't pick up.`);
            updateCall(callId, { status: "missed", endedAt: new Date() }).catch(() => {});
            finish(callId, false);
          }
        }, 45000);
      } catch (err) {
        console.error(err);
        toast.error(err?.name === "NotAllowedError" ? "Allow microphone access to make a call." : "Couldn't start the call. Check that the latest firestore.rules are published.");
        cleanup();
        setCall(null);
      }
    },
    [buildPeer, canCall, cleanup, finish, profile, role, user]
  );

  const answer = useCallback(async () => {
    if (!incoming) return;
    const data = incoming;
    setIncoming(null);
    speak(NOTICE);
    setCall({ id: data.id, peerName: data.callerName || "the other person", peerLabel: data.callerRole === "worker" ? "worker" : "customer", direction: "in", phase: "connecting", startedAt: 0 });
    try {
      callIdRef.current = data.id;
      const pc = await buildPeer(data.id, "callee");
      await pc.setRemoteDescription(data.offer);
      pc.flushCandidates?.();
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      await updateCall(data.id, { status: "active", answer: { type: ans.type, sdp: ans.sdp }, answeredAt: new Date() });
      unsubs.current.push(listenCall(data.id, (d) => d.status === "ended" && finish(data.id, false)));
    } catch (err) {
      console.error(err);
      toast.error(err?.name === "NotAllowedError" ? "Allow microphone access to answer." : "Couldn't connect the call.");
      updateCall(data.id, { status: "declined" }).catch(() => {});
      cleanup();
      setCall(null);
    }
  }, [buildPeer, cleanup, finish, incoming]);

  const decline = useCallback(() => {
    if (!incoming) return;
    updateCall(incoming.id, { status: "declined", endedAt: new Date() }).catch(() => {});
    setIncoming(null);
  }, [incoming]);

  const hangUp = useCallback(() => {
    const c = callRef.current;
    if (!c) return;
    if (c.id) finish(c.id, true);
    else { cleanup(); setCall(null); }
  }, [cleanup, finish]);

  const toggleMute = () => {
    const next = !muted;
    localRef.current?.getAudioTracks().forEach((t) => { t.enabled = !next; });
    setMuted(next);
  };

  useEffect(() => () => cleanup(), [cleanup]);

  const value = useMemo(() => ({ startCall, canCall, inCall: !!call }), [startCall, canCall, call]);

  return (
    <CallContext.Provider value={value}>
      {children}
      <audio ref={audioRef} autoPlay playsInline />

      {incoming && !call && (
        <div role="alertdialog" aria-label="Incoming call" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-sm rounded-3xl border border-line bg-white p-5 shadow-float sm:bottom-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Incoming call</p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {incoming.callerRole === "worker" ? "Your worker" : "Your customer"}
          </p>
          <p className="text-sm text-muted">{incoming.callerName}</p>
          <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-xs font-semibold">🔴 {NOTICE}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button onClick={decline} className="btn btn-danger"><FaPhoneSlash aria-hidden="true" /> Decline</button>
            <button onClick={answer} className="btn btn-ok"><FaPhoneAlt aria-hidden="true" /> Answer</button>
          </div>
        </div>
      )}

      {call && (
        <div role="dialog" aria-label="Call" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-sm rounded-3xl bg-[#0a0a0a] p-5 text-white shadow-float ring-1 ring-white/10 sm:bottom-6">
          <p className="text-xs font-bold uppercase tracking-wide text-white/60">
            {call.phase === "active" ? `On a call · ${fmtTime(seconds)}` : call.direction === "out" ? `Calling ${call.peerLabel}…` : "Connecting…"}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">{call.peerName}</p>
          <p className="mt-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">🔴 {NOTICE}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button onClick={toggleMute} className="btn btn-outline !bg-transparent !text-white">
              {muted ? <FaMicrophoneSlash aria-hidden="true" /> : <FaMicrophone aria-hidden="true" />} {muted ? "Unmute" : "Mute"}
            </button>
            <button onClick={hangUp} className="btn btn-danger"><FaPhoneSlash aria-hidden="true" /> End call</button>
          </div>
        </div>
      )}
    </CallContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCall() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error("useCall must be used inside <CallProvider>");
  return ctx;
}
