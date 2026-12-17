import { useState } from "react";

const ROUTE = "M 85 310 L 145 310 L 145 265 L 365 265 L 365 110 L 430 110";

const BUILDINGS = [
  { left: 34, top: 28, w: 78, h: 58, z: 64 },
  { left: 185, top: 26, w: 135, h: 60, z: 88 },
  { left: 185, top: 145, w: 68, h: 84, z: 112 },
  { left: 274, top: 150, w: 64, h: 78, z: 54 },
  { left: 405, top: 155, w: 82, h: 74, z: 76 },
  { left: 190, top: 292, w: 130, h: 56, z: 48 },
];

const BEACONS = [
  { label: "Verified Electrician", left: 55, top: 294, z: 56, border: "border-neon-cyan", live: true },
  { label: "Nearby Plumber", left: 300, top: 38, z: 96, border: "border-cyan-glow" },
  { label: "Carpenter", left: 378, top: 278, z: 64, border: "border-warning" },
];

const CAMERAS = [
  { id: "iso", label: "3D Iso", cls: "" },
  { id: "follow", label: "Follow", cls: "cam-follow" },
  { id: "top", label: "Radar", cls: "cam-top" },
];

/** Original isometric live-location city demo restored for the homepage. */
export default function LocationNetworkMap() {
  const [camera, setCamera] = useState("iso");
  return (
    <section className="wc-city-card w-full overflow-hidden rounded-[26px] border border-white/15 bg-[#090909] p-3 shadow-[0_24px_80px_rgba(0,0,0,.65)] sm:p-4" aria-label="WorkerConnect 3D location map demonstration">
      <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.035] p-2">
        <span className="flex items-center gap-2 px-2 text-[10px] font-bold uppercase tracking-[.2em] text-white/60"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/> Location network · Demo</span>
        <div className="flex gap-1.5" role="group" aria-label="Map camera controls">
          {CAMERAS.map((item) => (
            <button key={item.id} type="button" onClick={() => setCamera(item.id)} aria-pressed={camera===item.id}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${camera===item.id ? "border-white/50 bg-white text-black shadow-[0_0_18px_rgba(255,255,255,.16)]" : "border-white/15 bg-black text-white/80 hover:border-white/50 hover:text-white"}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="wc-city-stage relative h-[330px] overflow-hidden rounded-2xl border border-white/10 bg-[#030303] sm:h-[440px]">
        <div className="wc-city-grid absolute inset-0 opacity-80" />
        <div className={`wc-city-plane wc-city-${camera} absolute left-1/2 top-1/2`}>
          <div className="wc-city-road wc-road-a"/><div className="wc-city-road wc-road-b"/><div className="wc-city-road wc-road-c"/>
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width="500" height="360" viewBox="0 0 500 360" aria-hidden="true">
            <path d={ROUTE} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="13" strokeLinecap="round"/>
            <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="12 9" strokeLinecap="round" className="wc-route-dash"/>
          </svg>
          {BUILDINGS.map((b, i) => (
            <div key={i} className="wc-city-building" style={{left:`${b.left}px`,top:`${b.top}px`,width:`${b.w}px`,height:`${b.h}px`,"--h":`${b.z}px`}}>
              <span className="wc-city-roof"/><span className="wc-city-front"/><span className="wc-city-side"/>
            </div>
          ))}
          <span className="wc-city-pulse wc-pulse-a"/><span className="wc-city-pulse wc-pulse-b"/>
        </div>
        {BEACONS.map((marker) => <div key={marker.label} className="wc-city-marker" style={{left:`${marker.left/5}%`,top:`${marker.top/3.6}%`}}><span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/>{marker.label}</div>)}
        <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/80 px-3 py-2 text-[10px] font-semibold tracking-wide text-white/60 backdrop-blur">3D CITY VIEW <span className="mx-1 text-white/25">·</span> SAMPLE WORKER POSITIONS</div>
      </div>
    </section>
  );
}
