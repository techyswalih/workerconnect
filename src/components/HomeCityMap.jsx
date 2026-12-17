import { useState } from "react";
import { FaBolt, FaHammer, FaWrench } from "react-icons/fa";

const BUILDINGS = [
  { x: 8, y: 24, w: 16, h: 15, d: 23 },
  { x: 33, y: 11, w: 21, h: 17, d: 31 },
  { x: 48, y: 35, w: 15, h: 22, d: 27 },
  { x: 68, y: 13, w: 17, h: 15, d: 25 },
  { x: 20, y: 57, w: 20, h: 13, d: 21 },
  { x: 72, y: 57, w: 16, h: 18, d: 24 },
];

const PINS = [
  { label: "Nearby Plumber", x: 51, y: 15, icon: FaWrench },
  { label: "Carpenter", x: 77, y: 58, icon: FaHammer },
  { label: "Verified Electrician", x: 25, y: 68, icon: FaBolt },
];

export default function HomeCityMap() {
  const [view, setView] = useState("iso");

  return (
    <section className="home-map-shell" aria-label="WorkerConnect 3D location demonstration">
      <div className="home-map-toolbar">
        <span className="home-map-status"><i /> LOCATION NETWORK</span>
        <div className="home-map-controls" role="group" aria-label="Map view">
          {[
            ["iso", "3D Iso"],
            ["follow", "Follow"],
            ["radar", "Radar"],
          ].map(([id, label]) => (
            <button key={id} type="button" className={view === id ? "active" : ""} onClick={() => setView(id)} aria-pressed={view === id}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={`home-map-stage home-map-${view}`}>
        <div className="home-map-grid-glow" />
        <div className="home-map-plane">
          <div className="home-map-roads">
            <span className="home-road road-a" />
            <span className="home-road road-b" />
            <span className="home-road road-c" />
            <span className="home-road road-d" />
          </div>
          <svg className="home-map-route" viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true">
            <path d="M95 325 L190 325 L190 250 L360 250 L360 135 L435 135 L435 95" />
            <path className="route-dash" d="M95 325 L190 325 L190 250 L360 250 L360 135 L435 135 L435 95" />
            <circle cx="435" cy="95" r="7" />
          </svg>
          {BUILDINGS.map((building, index) => (
            <div
              key={index}
              className="home-map-building"
              style={{
                "--bx": `${building.x}%`,
                "--by": `${building.y}%`,
                "--bw": `${building.w}%`,
                "--bh": `${building.h}%`,
                "--bd": `${building.d}px`,
              }}
            >
              <span className="building-top" />
              <span className="building-front" />
              <span className="building-side" />
            </div>
          ))}
          <span className="home-map-customer"><i /> YOU</span>
        </div>
        {PINS.map((pin) => {
          const Icon = pin.icon;
          return (
            <div key={pin.label} className="home-map-pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
              <span className="home-map-pin-dot"><Icon /></span>
              <span>{pin.label}</span>
            </div>
          );
        })}
        <div className="home-map-coordinates">LIVE DISPATCH DEMO <span>GPS NETWORK · 3D VIEW</span></div>
      </div>
      <div className="home-map-footer">
        <span><i /> Workers shown in a location demo</span>
        <span>LIVE TRACKING AVAILABLE AFTER BOOKING ACCEPTANCE</span>
      </div>
    </section>
  );
}
