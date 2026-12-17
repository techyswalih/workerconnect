import React, { useState, useEffect } from "react";
import { HardHat, Hammer, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

const useRound = sec => { const [t, setT] = useState(0); useEffect(() => { if (t <= 0) return; const i = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(i); }, [t]); return [t, () => setT(sec)]; };
const rnd = n => Math.floor(Math.random() * n);
const N = 7;
const brick = (avoid = []) => { let c; do c = [rnd(N), rnd(N)]; while (avoid.some(a => a[0] === c[0] && a[1] === c[1])); return c; };

export function BrickDash() {
  const [p, setP] = useState([3, 3]);
  const [b, setB] = useState([[0, 0], [6, 1], [2, 5], [5, 6], [1, 3]]);
  const [score, setScore] = useState(0), [best, setBest] = useState(0);
  const [t, start] = useRound(30);
  const run = t > 0;
  useEffect(() => { if (!run && score > best) setBest(score); }, [run]);
  const go = (dx, dy) => {
    if (!run) return;
    const np = [Math.min(N - 1, Math.max(0, p[0] + dx)), Math.min(N - 1, Math.max(0, p[1] + dy))];
    setP(np);
    const hit = b.findIndex(c => c[0] === np[0] && c[1] === np[1]);
    if (hit > -1) { setScore(s => s + 1); setB(bs => bs.map((c, i) => i === hit ? brick([...bs, np]) : c)); }
  };
  const key = e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); go(...m); } };
  return <div className="game" tabIndex={0} onKeyDown={key}>
    <div className="game-bar"><b>Brick Dash</b><span>Score {score}</span><span>Best {best}</span><span>{run ? `${t}s` : "30s round"}</span></div>
    <div className="gmap" style={{ gridTemplateColumns: `repeat(${N},1fr)` }}>
      {Array.from({ length: N * N }, (_, i) => { const x = i % N, y = Math.floor(i / N); const isP = p[0] === x && p[1] === y, isB = b.some(c => c[0] === x && c[1] === y);
        return <div key={i} className={`gcell${(x + y) % 2 ? " alt" : ""}`}>{isP ? <HardHat size={20} className="gp" /> : isB ? <i className="gbrick" /> : null}</div>; })}
    </div>
    <div className="game-foot">
      <button className="btn" onClick={() => { setScore(0); setP([3, 3]); start(); }}>{run ? "Restart" : "Start round"}</button>
      <div className="dpad"><button className="btn" aria-label="Up" onClick={() => go(0, -1)}><ArrowUp size={14} /></button><button className="btn" aria-label="Left" onClick={() => go(-1, 0)}><ArrowLeft size={14} /></button><button className="btn" aria-label="Down" onClick={() => go(0, 1)}><ArrowDown size={14} /></button><button className="btn" aria-label="Right" onClick={() => go(1, 0)}><ArrowRight size={14} /></button></div>
    </div>
    <p className="game-tip">Guide the hard hat across the site map and collect bricks. Arrow keys work too.</p>
  </div>;
}

export function NailTap() {
  const [nail, setNail] = useState(-1), [score, setScore] = useState(0), [best, setBest] = useState(0), [miss, setMiss] = useState(false);
  const [t, start] = useRound(20);
  const run = t > 0;
  useEffect(() => { if (!run) { setNail(-1); return; } const i = setInterval(() => setNail(rnd(9)), 750); return () => clearInterval(i); }, [run]);
  useEffect(() => { if (!run && score > best) setBest(score); }, [run]);
  const hit = i => { if (!run) return; if (i === nail) { setScore(s => s + 1); setNail(-1); } else { setMiss(true); setTimeout(() => setMiss(false), 150); } };
  return <div className="game">
    <div className="game-bar"><b>Nail Tap</b><span>Score {score}</span><span>Best {best}</span><span>{run ? `${t}s` : "20s round"}</span></div>
    <div className={`nails${miss ? " miss" : ""}`}>{Array.from({ length: 9 }, (_, i) => <button key={i} aria-label={`Hole ${i + 1}`} className={`nailhole${i === nail ? " up" : ""}`} onClick={() => hit(i)}>{i === nail ? <Hammer size={22} /> : <i />}</button>)}</div>
    <div className="game-foot"><button className="btn" onClick={() => { setScore(0); start(); }}>{run ? "Restart" : "Start round"}</button></div>
    <p className="game-tip">Tap each nail as it pops up before it hides.</p>
  </div>;
}
