import { FaBolt, FaCube, FaHammer, FaPaintRoller, FaTools, FaWrench, FaSnowflake } from "react-icons/fa";

import Tilt from "./Tilt";
import { TRADES } from "../utils/professions";

/** A real CSS-3D cube that spins. Icons sit on its faces. */
export function Cube3D({ size = 120, violet = false, className = "", duration = 16 }) {
  const icons = [FaWrench, FaBolt, FaHammer, FaPaintRoller, FaSnowflake, FaTools];
  return (
    <div className={`scene ${className}`} aria-hidden="true">
      <div className={`cube ${violet ? "violet" : ""}`} style={{ "--cs": `${size}px`, "--cd": `${duration}s` }}>
        {icons.map((Icon, i) => (
          <div key={i} className="cube-face">
            <Icon />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Trade tiles orbiting a centre cube in 3D. Pauses on hover. */
export function TradeOrbit({ height = 420 }) {
  const items = TRADES.filter((t) => ["Electrician", "Plumber", "Carpenter", "Painter", "AC Technician", "Cleaner", "Welder", "Locksmith"].includes(t.id));
  const radius = 230;
  return (
    <div className="scene relative mx-auto grid w-full place-items-center overflow-hidden" style={{ height, perspective: "1100px" }}>
      <div className="floor-glow absolute bottom-6 h-16 w-[70%]" aria-hidden="true" />
      <div className="ring3d" style={{ width: 0, height: 0 }} aria-hidden="true">
        <div className="absolute" style={{ left: -45, top: -45, transformStyle: "preserve-3d" }}>
          <Cube3D size={90} duration={12} violet />
        </div>
        {items.map((t, i) => {
          const angle = (360 / items.length) * i;
          return (
            <div
              key={t.id}
              className="ring3d-item"
              style={{ transform: `rotateY(${angle}deg) translateZ(${radius}px)` }}
            >
              <div className="float-y" style={{ "--fdl": `${i * -0.6}s`, marginLeft: -44, marginTop: -44 }}>
                <div className="glass-tile h-[88px] w-[88px] text-3xl" style={{ color: t.color }}>
                  <t.icon />
                  <span className="mt-1 text-[10px] font-bold text-on-surface">{t.id}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A few small drifting cubes for hero backdrops. */
export function FloatingCubes() {
  const spots = [
    ["4%", "8%", 38, false, 11],
    ["92%", "14%", 52, true, 15],
    ["47%", "88%", 30, false, 13],
    ["84%", "72%", 40, true, 18],
  ];
  return (
    <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
      {spots.map(([l, t, size, violet, dur], i) => (
        <div key={i} className="float-y absolute opacity-70" style={{ left: l, top: t, "--fd": `${5 + i}s` }}>
          <Cube3D size={size} violet={violet} duration={dur} />
        </div>
      ))}
    </div>
  );
}

/** Dashboard stat as a floating, tilting 3D tile. */
export function Stat3D({ icon: Icon = FaCube, label, value, tone = "cyan" }) {
  const color = tone === "violet" ? "#A78BFA" : tone === "green" ? "#4ADE80" : "#00F0FF";
  return (
    <Tilt max={10}>
      <div className="panel-3d flex items-center gap-4 p-4" style={{ borderColor: `${color}66` }}>
        <span className="glass-tile h-14 w-14 shrink-0 text-2xl" style={{ color }}>
          <Icon />
        </span>
        <span>
          <span className="stat-3d block font-display text-3xl font-extrabold leading-none" style={{ color }}>{value}</span>
          <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{label}</span>
        </span>
      </div>
    </Tilt>
  );
}


