import { Link } from "react-router-dom";
import { Cube3D } from "./Objects3D";
import { TRADES } from "../utils/professions";

// Positions are percentages of the square stage, spaced so no piece covers another.
const SPOTS = [
  ["Electrician", 50, 13, 0],
  ["Carpenter", 18, 31, 18],
  ["Welder", 82, 31, -18],
  ["Plumber", 18, 69, 18],
  ["Locksmith", 82, 69, -18],
  ["Cleaner", 50, 86, 0],
];

const at = (x, y) => ({ left: `${x}%`, top: `${y}%` });

export default function HeroScene() {
  return (
    <div className="hero-scene" role="group" aria-label="Popular WorkerConnect services">
      <div className="hs-item" style={at(50, 50)} aria-hidden="true"><div className="gyro3d" style={{ "--s": "150px" }}><b /><b /><b /></div></div>
      <div className="hs-item" style={at(50, 50)} aria-hidden="true"><Cube3D size={68} duration={14} violet /></div>

      <div className="hs-item" style={at(10, 9)} aria-hidden="true"><div className="coin3d">₹</div></div>
      <div className="hs-item" style={at(89, 9)} aria-hidden="true"><Cube3D size={32} duration={10} /></div>
      <div className="hs-item" style={at(10, 90)} aria-hidden="true"><Cube3D size={32} duration={12} violet /></div>
      <div className="hs-item" style={at(89, 90)} aria-hidden="true"><div className="ball3d" /></div>

      {SPOTS.map(([id, x, y, ry], i) => {
        const trade = TRADES.find((t) => t.id === id);
        if (!trade) return null;
        const Icon = trade.icon;
        return (
          <div key={id} className="hs-item" style={at(x, y)}>
            <Link to={`/workers?q=${encodeURIComponent(id)}`} className="slab hs-tile" style={{ "--ry": `${ry}deg`, "--delay": `${i * -0.8}s` }}>
              <i style={{ background: trade.color, color: trade.onColor }} aria-hidden="true"><Icon /></i>
              {id}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
