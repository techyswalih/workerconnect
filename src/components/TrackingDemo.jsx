import { FaBolt, FaCarSide, FaHammer, FaHome, FaWrench } from "react-icons/fa";

/* Homepage demo: a worker's car drives along a route over a 3D city to the customer. Decorative. */

const ROUTE = "M 85 310 L 145 310 L 145 265 L 365 265 L 365 110 L 430 110";

const BUILDINGS = [
  { left: 34, top: 28, w: 78, h: 58, z: 64 },
  { left: 185, top: 26, w: 135, h: 60, z: 88 },
  { left: 185, top: 145, w: 68, h: 84, z: 112 },
  { left: 274, top: 150, w: 64, h: 78, z: 54 },
  { left: 405, top: 155, w: 82, h: 74, z: 76 },
  { left: 190, top: 292, w: 130, h: 56, z: 48 },
];

const MARKERS = [
  { label: "Verified Electrician", left: 11, top: 82, icon: FaBolt },
  { label: "Nearby Plumber", left: 60, top: 11, icon: FaWrench },
  { label: "Carpenter", left: 76, top: 77, icon: FaHammer },
];

export default function TrackingDemo() {
  return (
    <section
      className="wc-city-card w-full overflow-hidden rounded-[26px] border border-white/15 bg-[#090909] p-3 shadow-[0_24px_80px_rgba(0,0,0,.65)] sm:p-4"
      aria-label="Example of a worker's car moving on the map toward a customer"
    >
      <div className="wc-city-stage relative h-[330px] overflow-hidden rounded-2xl border border-white/10 bg-[#030303] sm:h-[440px]">
        <div className="wc-city-grid absolute inset-0 opacity-80" />
        <div className="wc-city-plane absolute left-1/2 top-1/2">
          <div className="wc-city-road wc-road-a" />
          <div className="wc-city-road wc-road-b" />
          <div className="wc-city-road wc-road-c" />
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width="500" height="360" viewBox="0 0 500 360" aria-hidden="true">
            <path d={ROUTE} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="13" strokeLinecap="round" />
            <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="12 9" strokeLinecap="round" className="wc-route-dash" />
          </svg>
          {BUILDINGS.map((b, i) => (
            <div key={i} className="wc-city-building" style={{ left: `${b.left}px`, top: `${b.top}px`, width: `${b.w}px`, height: `${b.h}px`, "--h": `${b.z}px` }}>
              <span className="wc-city-roof" />
              <span className="wc-city-front" />
              <span className="wc-city-side" />
            </div>
          ))}
          {/* the customer at the end of the route */}
          <span className="td-home" style={{ left: "430px", top: "110px" }} aria-hidden="true"><FaHome /></span>
          {/* the worker's car, driving the route */}
          <span className="td-car" style={{ offsetPath: `path("${ROUTE}")` }} aria-hidden="true"><FaCarSide /></span>
        </div>
        {MARKERS.map((m) => (
          <div key={m.label} className="wc-city-marker" style={{ left: `${m.left}%`, top: `${m.top}%` }}>
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[10px] text-black"><m.icon /></span>
            {m.label}
          </div>
        ))}
        <div className="td-eta">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
          Your plumber is on the way
          <b>6 min</b>
        </div>
      </div>
    </section>
  );
}
