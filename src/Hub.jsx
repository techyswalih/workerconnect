import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Power, HardHat, Home, Gamepad2, Bell, CheckCircle2 } from "lucide-react";
import { BrickDash, NailTap } from "./Games";

const KEY = "buildlink-demo-v1", ETA = 90;
const init = { online: false, job: null, msgs: [], notifs: [] };
const load = () => { try { return { ...init, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return init; } };
const uid = () => Math.random().toString(36).slice(2, 9);
const note = (to, title, body) => ({ id: uid(), to, title, body, t: Date.now() });
const trades = ["Mason", "Electrician", "Plumber", "Carpenter"];

function useShared() {
  const [s, set] = useState(load);
  useEffect(() => { const f = e => e.key === KEY && set(load()); window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); }, []);
  const upd = useCallback(fn => set(p => { const n = fn(p); n.notifs = n.notifs.slice(-20); n.msgs = n.msgs.slice(-60); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; }), []);
  return [s, upd];
}
const ping = () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(.07, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .4); o.start(); o.stop(c.currentTime + .4); } catch {} };
const askPerm = () => { try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch {} };
const native = n => { try { if (document.hidden && Notification.permission === "granted") new Notification(n.title, { body: n.body }); } catch {} };

export const Cube = ({ s = 54, style }) => <div className="cube-wrap" style={style}><div className="cube" style={{ "--s": s + "px", "--h": s / 2 + "px" }}>{[0, 1, 2, 3, 4, 5].map(i => <i key={i} />)}</div></div>;

function Celebrate({ show }) {
  const bits = useMemo(() => Array.from({ length: 44 }, (_, i) => ({ id: i, x: (Math.random() - .5) * 760, y: -80 - Math.random() * 300, r: Math.random() * 720, c: ["#b9a8ff", "#f5f3ff", "#7c6af0", "#e6c36a", "#8cebb8"][i % 5], d: Math.random() * .25 })), [show]);
  return <AnimatePresence>{show && <motion.div className="celebrate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    {bits.map(b => <motion.span key={b.id} className="bit" style={{ background: b.c }} initial={{ x: 0, y: 0, scale: 0 }} animate={{ x: b.x, y: [0, b.y, b.y + 420], rotate: b.r, scale: 1 }} transition={{ duration: 2.2, delay: b.d, ease: "easeOut" }} />)}
    <motion.div className="celebrate-card" initial={{ scale: .4, rotateX: -70 }} animate={{ scale: 1, rotateX: 0 }} exit={{ scale: .8, opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}>
      <Power size={34} /><h3>You're online!</h3><p>Customers can now send you bookings.</p>
    </motion.div></motion.div>}</AnimatePresence>;
}

export default function Hub() {
  const [s, upd] = useShared();
  const [role, setRole] = useState("customer"), [pop, setPop] = useState([]), [party, setParty] = useState(false), [draft, setDraft] = useState(""), [game, setGame] = useState(0), [now, setNow] = useState(Date.now());
  const seen = useRef(new Set()), chatEnd = useRef(null);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => {
    s.notifs.filter(n => n.to === role && !seen.current.has(n.id) && Date.now() - n.t < 60000).forEach(n => {
      seen.current.add(n.id); ping(); native(n); setPop(p => [...p, n]);
      setTimeout(() => setPop(p => p.filter(x => x.id !== n.id)), 5500);
    });
  }, [s.notifs, role]);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: "nearest" }); }, [s.msgs.length, role]);

  const other = role === "customer" ? "worker" : "customer", j = s.job, live = j && j.status !== "done";
  const left = j?.arriveAt ? Math.max(0, Math.ceil((j.arriveAt - now) / 1000)) : ETA, pct = j?.status === "requested" ? 0 : j?.status === "arriving" ? (1 - left / ETA) * 100 : 100;
  const send = e => { e.preventDefault(); const text = draft.trim(); if (!text) return; askPerm(); setDraft("");
    upd(p => ({ ...p, msgs: [...p.msgs, { id: uid(), from: role, text }], notifs: [...p.notifs, note(other, `New message from the ${role}`, text)] })); };
  const setJob = (patch, to, title, body) => upd(p => ({ ...p, job: patch === null ? null : { ...p.job, ...patch }, notifs: to ? [...p.notifs, note(to, title, body)] : p.notifs }));
  const book = t => { askPerm(); upd(p => ({ ...p, job: { id: uid(), trade: t, status: "requested" }, notifs: [...p.notifs, note("worker", "New booking request", `A customer needs a ${t}.`)] })); };
  const toggleOnline = () => { askPerm(); const on = !s.online; upd(p => ({ ...p, online: on })); if (on) { setParty(true); setTimeout(() => setParty(false), 3000); } };

  const Chat = <div className="chat"><div className="chat-list">{s.msgs.length === 0 && <p className="empty">No messages yet. Say hello to the {other}.</p>}
    {s.msgs.map(m => <div key={m.id} className={`bubble ${m.from === role ? "me" : "them"}`}>{m.text}</div>)}<div ref={chatEnd} /></div>
    <form onSubmit={send}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Message the ${other}…`} /><button className="btn primary" aria-label="Send"><Send size={15} /></button></form></div>;

  return <section id="hub" className="section-pad hub-section">
    <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> LIVE DEMO</div><h2>BOOK. TRACK.<br /><em>BUILD.</em></h2></div>
      <p className="section-lead">Switch between the customer and worker views. Open a second tab to see messages and bookings arrive live as notifications.</p></div>
    <div className="role-tabs">{["customer", "worker"].map(r => <button key={r} className={`btn${role === r ? " primary" : ""}`} onClick={() => setRole(r)}>{r === "customer" ? <Home size={15} /> : <HardHat size={15} />} {r === "customer" ? "Customer" : "Worker"} view</button>)}</div>
    <div className="hub-grid">
      <div className="panel tilt">
        {role === "worker" ? <>
          <div className="panel-head"><h3>Worker dashboard</h3><span className={`status ${s.online ? "on" : ""}`}>{s.online ? "Online" : "Offline"}</span></div>
          <button className={`btn power${s.online ? " on" : ""}`} onClick={toggleOnline}><Power size={22} /> {s.online ? "Go offline" : "Go online"}</button>
          {!s.online && <p className="empty">Go online to start receiving booking requests.</p>}
          {s.online && !live && <p className="empty">Waiting for the next booking…</p>}
          {j && s.online && <div className="jobcard"><b>{j.trade} job</b><span>Status: {j.status}</span>
            {j.status === "requested" && <button className="btn primary" onClick={() => setJob({ status: "arriving", arriveAt: Date.now() + ETA * 1000 }, "customer", "Worker accepted", `Your ${j.trade} is on the way. ETA ${ETA}s in this demo.`)}>Accept booking</button>}
            {j.status === "arriving" && <button className="btn primary" onClick={() => setJob({ status: "working" }, "customer", "Worker has arrived", "The work has started.")}>I've arrived: start work</button>}
            {j.status === "working" && <button className="btn primary" onClick={() => setJob({ status: "done" }, "customer", "Work finished", "Your job is complete. Thanks for booking!")}><CheckCircle2 size={15} /> Finish work</button>}
            {j.status === "done" && <><em>Job complete.</em><button className="btn" onClick={() => setJob(null)}>Clear</button></>}</div>}
        </> : <>
          <div className="panel-head"><h3>Customer dashboard</h3><span className={`status ${s.online ? "on" : ""}`}>Worker {s.online ? "online" : "offline"}</span></div>
          {(!j || j.status === "done") && <>
            {j?.status === "done" && <div className="jobcard"><b><CheckCircle2 size={15} /> {j.trade} finished the work</b><span>The games have been packed away.</span></div>}
            <p className="empty">Choose a trade to book:</p><div className="trades">{trades.map(t => <button key={t} className="btn" onClick={() => book(t)}>{t}</button>)}</div></>}
          {live && <><div className="jobcard"><b>{j.trade} booked</b><span>{j.status === "requested" ? "Waiting for a worker to accept…" : j.status === "arriving" ? `Arriving in ${left}s` : "Work in progress"}</span></div>
            <div className="track"><span className="pin"><HardHat size={16} /></span><motion.span className="pin wk" animate={{ left: `${Math.min(pct, 94)}%` }} transition={{ duration: .8 }}><HardHat size={16} /></motion.span><span className="pin home"><Home size={16} /></span></div></>}
        </>}
      </div>
      <div className="panel tilt"><div className="panel-head"><h3>Messages</h3><Bell size={16} /></div>{Chat}</div>
    </div>
    {role === "customer" && live && <div className="panel games tilt"><div className="panel-head"><h3><Gamepad2 size={16} /> While you wait</h3><div className="game-tabs">{["Brick Dash", "Nail Tap"].map((g, i) => <button key={g} className={`btn${game === i ? " primary" : ""}`} onClick={() => setGame(i)}>{g}</button>)}</div></div>{game === 0 ? <BrickDash /> : <NailTap />}</div>}
    <Celebrate show={party} />
    <div className="pops" aria-live="polite"><AnimatePresence>{pop.map(n => <motion.div key={n.id} className="pop" layout initial={{ x: 340, opacity: 0, rotateY: 50 }} animate={{ x: 0, opacity: 1, rotateY: 0 }} exit={{ x: 340, opacity: 0 }}>
      <span className="pop-ico"><Bell size={16} /></span><div><b>{n.title}</b><p>{n.body}</p></div><button aria-label="Dismiss" onClick={() => setPop(p => p.filter(x => x.id !== n.id))}>×</button></motion.div>)}</AnimatePresence></div>
  </section>;
}
