import { useState } from "react";
import { FaKey, FaMapMarkerAlt } from "react-icons/fa";
import "./StitchCityMap.css";

/* The 3D city road-map demo from the Google Stitch landing page design. Sample data only. */

const ROUTE = "M 85 310 L 145 310 L 145 265 L 365 265 L 365 110 L 430 110";

const BUILDINGS = [
  { left: 34, top: 28, w: 78, h: 58, z: 64 },
  { left: 185, top: 26, w: 135, h: 60, z: 88 },
  { left: 185, top: 145, w: 68, h: 84, z: 112 },
  { left: 274, top: 150, w: 64, h: 78, z: 54 },
  { left: 405, top: 155, w: 82, h: 74, z: 76 },
  { left: 190, top: 292, w: 130, h: 56, z: 48 },
];

const WORKERS = {
  pro1: { label: "Verified Electrician", name: "Professional 01 • 4.9 ★", role: "Verified Electrician • 1.2 km away", eta: "ETA 06:00", rate: "₹650 UPI", left: 55, top: 294, z: 56, tone: "cyan", ring: true },
  pro2: { label: "Nearby Plumber", name: "Professional 02 • 4.8 ★", role: "Verified Plumber • 2.1 km away", eta: "ETA 09:30", rate: "₹700 Cash", left: 300, top: 38, z: 96, tone: "blue" },
  pro3: { label: "Cleaning Unit 03", name: "Cleaning Unit 03 • 4.9 ★", role: "Deep Cleaning Pro • 0.8 km away", eta: "ETA 04:15", rate: "₹550 UPI", left: 378, top: 278, z: 64, tone: "orange" },
};

export default function StitchCityMap() {
  const [active, setActive] = useState("pro1");
  const w = WORKERS[active];

  return (
    <div className="scm-panel">
      <div className="scm-bar">
        <span className="scm-dot" aria-hidden="true" />
        <span className="scm-bar-title">SECTOR GRID • LIVE TELEMETRY</span>
      </div>

      <div className="scm-viewport">
        <div className="scm-plane">
          <div className="scm-board">
            <svg viewBox="0 0 520 380" className="scm-svg" aria-hidden="true">
              <g stroke="#18264A" strokeWidth="18" strokeLinecap="round" fill="none">
                <path d="M 0 110 L 520 110" /><path d="M 0 265 L 520 265" />
                <path d="M 145 0 L 145 380" /><path d="M 365 0 L 365 380" />
              </g>
              <g stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="2" fill="none">
                <path d="M 0 110 L 520 110" /><path d="M 0 265 L 520 265" />
                <path d="M 145 0 L 145 380" /><path d="M 365 0 L 365 380" />
              </g>
              <path d={ROUTE} fill="none" stroke="#2563EB" strokeWidth="8" strokeOpacity="0.45" strokeLinecap="round" strokeLinejoin="round" />
              <path d={ROUTE} fill="none" stroke="#00F0FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="scm-route-dash" />
              <g>
                <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path={ROUTE} />
                <circle r="14" fill="#00F0FF" opacity="0.28" />
                <rect x="-10" y="-6" width="20" height="12" rx="4" fill="#00F0FF" stroke="#050A18" strokeWidth="2" />
              </g>
            </svg>

            {BUILDINGS.map((b, i) => (
              <div key={i} className="scm-bldg" style={{ left: b.left, top: b.top, width: b.w, height: b.h, "--h": `${b.z}px` }} aria-hidden="true">
                <div className="scm-face scm-front" />
                <div className="scm-face scm-side" />
                <div className="scm-face scm-top" />
              </div>
            ))}

            {Object.entries(WORKERS).map(([id, p]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                aria-pressed={active === id}
                className={`scm-beacon no-3d scm-${p.tone}`}
                style={{ left: p.left, top: p.top, transform: `translateZ(${p.z}px) rotateX(-38deg)` }}
              >
                <span className="scm-beacon-dot">
                  {p.ring && <span className="scm-beacon-ring" />}
                  <span className="scm-beacon-core" />
                </span>
                {p.label}
              </button>
            ))}

            <div className="scm-destination" style={{ left: 396, top: 92, transform: "translateZ(74px) rotateX(-38deg)" }}>
              <FaMapMarkerAlt aria-hidden="true" />
              Destination Pin
            </div>
          </div>
        </div>

        <div className="scm-hud" aria-live="polite">
          <div className="scm-hud-head">
            <span className="scm-hud-name">{w.name}</span>
            <span className="scm-chip">En Route</span>
          </div>
          <p className="scm-hud-role">{w.role}</p>
          <div className="scm-hud-foot">
            <span className="scm-cyan">{w.eta}</span>
            <span>{w.rate}</span>
          </div>
        </div>

        <div className="scm-code">
          <FaKey className="scm-cyan" aria-hidden="true" />
          <div>
            <span className="scm-code-label">Start Code</span>
            <span className="scm-code-value">WC-4829</span>
          </div>
        </div>
      </div>
    </div>
  );
}
