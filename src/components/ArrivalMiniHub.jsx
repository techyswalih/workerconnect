import { useState } from "react";
import { FaBolt, FaMapMarkerAlt, FaTools, FaTrophy } from "react-icons/fa";

const TOOLS = ["🔧", "⚙️", "🔩", "🪛", "🧰"];

/** A compact arrival map preview and lightweight waiting games for customers. */
export default function ArrivalMiniHub({ booking }) {
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(TOOLS[0]);
  const [memory, setMemory] = useState(["🔧", "⚙️", "🔧", "⚙️"]);
  const [revealed, setRevealed] = useState([]);
  const [matched, setMatched] = useState([]);
  const [game, setGame] = useState("tools");

  const catchTool = () => {
    setScore((value) => value + 1);
    setTarget(TOOLS[Math.floor(Math.random() * TOOLS.length)]);
  };

  const flipTile = (index) => {
    if (revealed.includes(index) || matched.includes(index) || revealed.length === 2) return;
    const next = [...revealed, index];
    setRevealed(next);
    if (next.length === 2) {
      if (memory[next[0]] === memory[next[1]]) {
        setMatched((items) => [...items, ...next]);
        setRevealed([]);
      } else {
        window.setTimeout(() => setRevealed([]), 650);
      }
    }
  };

  const resetMemory = () => {
    setMemory(["🔧", "⚙️", "🔧", "⚙️"].sort(() => Math.random() - 0.5));
    setRevealed([]);
    setMatched([]);
  };

  return (
    <section className="arrival-hub surface mt-3 p-4" aria-label="While your worker is arriving">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-neon-cyan"><FaBolt /> Arrival lounge</p>
          <h3 className="mt-1 text-lg font-extrabold">Your worker is on the way</h3>
          <p className="text-xs text-muted">A little map and something to play while you wait.</p>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">LIVE TRIP</span>
      </div>

      <div className="arrival-mini-map relative overflow-hidden rounded-xl" role="img" aria-label={`Schematic route from ${booking.workerName || "your worker"} to your location`}>
        <svg viewBox="0 0 560 180" preserveAspectRatio="xMidYMid slice" className="h-36 w-full" aria-hidden="true">
          <defs>
            <pattern id="arrival-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#555" strokeOpacity=".2" strokeWidth="1" /></pattern>
            <linearGradient id="arrival-road" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3b3b3b"/><stop offset="1" stopColor="#242424"/></linearGradient>
          </defs>
          <rect width="560" height="180" fill="#111"/><rect width="560" height="180" fill="url(#arrival-grid)"/>
          <path d="M-20 132L80 88L170 108L255 45L360 70L470 22L590 55M25 190L115 125L190 140L290 100L370 125L470 90L570 115M100 -20L150 55L135 110L190 200M330 -20L300 55L350 110L330 200M485 -20L440 45L470 100L455 200" fill="none" stroke="url(#arrival-road)" strokeWidth="19" strokeLinecap="round"/>
          <path d="M-20 132L80 88L170 108L255 45L360 70L470 22L590 55" fill="none" stroke="#737373" strokeOpacity=".65" strokeWidth="1.5" strokeDasharray="5 7"/>
          <path d="M92 84C165 100 185 120 255 45S380 75 470 22" fill="none" stroke="#00e5d4" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 6"/>
          <circle cx="92" cy="84" r="13" fill="#00e5d4" fillOpacity=".18"/><circle cx="92" cy="84" r="5" fill="#00e5d4"/>
          <circle cx="470" cy="22" r="15" fill="#a78bfa" fillOpacity=".2"/><circle cx="470" cy="22" r="6" fill="#c4b5fd"/>
          <text x="72" y="62" fill="#b8fff8" fontSize="11" fontWeight="700">WORKER</text><text x="442" y="52" fill="#ddd6fe" fontSize="11" fontWeight="700">YOU</text>
        </svg>
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1.5 text-[11px] font-semibold text-white"><FaMapMarkerAlt className="text-teal-300"/> Route preview</div>
        <div className="absolute bottom-2 right-2 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1.5 text-[11px] text-zinc-300">{booking.workerName || "Worker"} → You</div>
      </div>
      <p className="mt-2 text-[11px] text-muted">Illustrative mini-map · use the live tracker above for the worker's actual GPS location.</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-sm font-bold">Play while you wait</p><p className="text-xs text-muted">Quick mini-games · no downloads</p></div>
        <div className="flex rounded-lg border border-white/10 bg-black/30 p-1">
          <button type="button" onClick={() => setGame("tools")} className={`rounded-md px-3 py-1.5 text-xs font-bold ${game === "tools" ? "bg-teal-400 text-black" : "text-zinc-400"}`}>Tool Rush</button>
          <button type="button" onClick={() => setGame("memory")} className={`rounded-md px-3 py-1.5 text-xs font-bold ${game === "memory" ? "bg-teal-400 text-black" : "text-zinc-400"}`}>Memory</button>
        </div>
      </div>

      {game === "tools" ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3">
          <div><p className="text-xs text-muted">Tap the tool to collect it</p><p className="mt-1 text-2xl" aria-live="polite">{target}</p><p className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-300"><FaTrophy /> Score: {score}</p></div>
          <button type="button" onClick={catchTool} className="btn btn-gold btn-sm min-w-28"><FaTools /> Collect tool</button>
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-white/10 bg-black/25 p-3">
          <div className="mb-2 flex items-center justify-between"><p className="text-xs text-muted">Find both matching pairs</p><button type="button" onClick={resetMemory} className="text-xs font-bold text-teal-300">Restart</button></div>
          <div className="grid max-w-52 grid-cols-4 gap-2">
            {memory.map((item, index) => <button key={index} type="button" onClick={() => flipTile(index)} aria-label={`Memory tile ${index + 1}`} className={`grid aspect-square place-items-center rounded-lg border text-xl transition ${matched.includes(index) ? "border-emerald-400/50 bg-emerald-400/10" : "border-white/10 bg-zinc-800 hover:border-teal-300/60"}`}>{revealed.includes(index) || matched.includes(index) ? item : "?"}</button>)}
          </div>
          {matched.length === 4 && <p className="mt-2 text-xs font-bold text-emerald-400">All pairs matched. Nice work!</p>}
        </div>
      )}
    </section>
  );
}
