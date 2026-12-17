import { FaBolt, FaHammer, FaPaintRoller, FaRupeeSign, FaSnowflake, FaStar, FaTools, FaWrench } from "react-icons/fa";

/* Pure-CSS 3D objects for the obsidian theme. All are decorative (aria-hidden). */

const CUBE_ICONS = [FaWrench, FaBolt, FaHammer, FaPaintRoller, FaSnowflake, FaTools];

/** Glass cube with trade icons on each face. */
export function GlassCube({ size = 120, duration = 16, tone = "cyan", className = "", style }) {
  return (
    <div aria-hidden="true" className={`ob-scene ${className}`} style={style}>
      <div className={`ob-cube ob-${tone}`} style={{ "--s": `${size}px`, "--dur": `${duration}s` }}>
        {CUBE_ICONS.map((Icon, i) => (
          <span key={i} className="ob-cube-face">
            <Icon />
          </span>
        ))}
      </div>
    </div>
  );
}

/** The hero object: a large spinning glass cube inside rotating gyroscope rings. */
export function HeroCube() {
  return (
    <div className="ob-hero" aria-hidden="true">
      <div className="ob-hero-floor" />
      <div className="ob-hero-pedestal">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ transform: `rotateX(90deg) translateZ(${-i * 3}px)` }} />
        ))}
      </div>
      <div className="ob-hero-stage">
        <span className="ob-ring ob-ring-a" />
        <span className="ob-ring ob-ring-b" />
        <span className="ob-ring ob-ring-c" />
        <GlassCube size={170} duration={14} />
        <span className="ob-sat ob-sat-a" />
        <span className="ob-sat ob-sat-b" />
        <span className="ob-sat ob-sat-c" />
      </div>
      <span className="ob-hero-glow" />
    </div>
  );
}

/** A four-sided pyramid. */
export function Pyramid({ size = 70, tone = "violet", duration = 12, className = "", style }) {
  return (
    <div aria-hidden="true" className={`ob-scene ${className}`} style={style}>
      <div className={`ob-pyramid ob-${tone}`} style={{ "--s": `${size}px`, "--dur": `${duration}s` }}>
        <span /><span /><span /><span />
        <i className="ob-pyramid-base" />
      </div>
    </div>
  );
}

/** A thick spinning ring. */
export function Torus({ size = 90, tone = "cyan", duration = 10, className = "", style }) {
  return (
    <div aria-hidden="true" className={`ob-scene ${className}`} style={style}>
      <div className={`ob-torus ob-${tone}`} style={{ "--s": `${size}px`, "--dur": `${duration}s` }}>
        {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
          <span key={z} style={{ transform: `translateZ(${z * 2}px)` }} />
        ))}
      </div>
    </div>
  );
}

/** A spinning coin, rupee or star. */
export function Coin({ size = 90, icon = "rupee", className = "", style }) {
  const Icon = icon === "star" ? FaStar : FaRupeeSign;
  return (
    <div aria-hidden="true" className={`ob-scene ${className}`} style={style}>
      <div className="ob-coin" style={{ "--s": `${size}px` }}>
        {Array.from({ length: 11 }, (_, i) => i - 5).map((z) => (
          <span key={z} className="ob-coin-layer" style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <span className="ob-coin-face" style={{ transform: "translateZ(6px)" }}><Icon /></span>
        <span className="ob-coin-face" style={{ transform: "rotateY(180deg) translateZ(6px)" }}><Icon /></span>
      </div>
    </div>
  );
}

/** A glossy sphere. */
export function Sphere({ size = 40, tone = "cyan", className = "", style }) {
  return <span aria-hidden="true" className={`ob-sphere ob-${tone} ${className}`} style={{ width: size, height: size, ...style }} />;
}

/** An isometric 3D box used as a bar or pillar. */
export function Pillar({ height = 120, width = 64, tone = "cyan", children }) {
  return (
    <div className="ob-pillar-wrap" aria-hidden="true">
      <div className={`ob-pillar ob-${tone}`} style={{ "--h": `${height}px`, "--w": `${width}px` }}>
        <span className="ob-pf ob-pf-front" />
        <span className="ob-pf ob-pf-back" />
        <span className="ob-pf ob-pf-right" />
        <span className="ob-pf ob-pf-left" />
        <span className="ob-pf ob-pf-top">{children}</span>
      </div>
    </div>
  );
}

const FIELD = [
  ["cube", "3%", "6%", 46, "cyan", 13],
  ["pyramid", "90%", "4%", 56, "violet", 14],
  ["torus", "80%", "38%", 70, "cyan", 11],
  ["sphere", "8%", "44%", 26, "violet"],
  ["cube", "48%", "92%", 34, "violet", 17],
  ["pyramid", "18%", "80%", 44, "cyan", 16],
  ["sphere", "70%", "86%", 18, "cyan"],
  ["torus", "30%", "18%", 40, "violet", 9],
];

/** Many floating 3D shapes scattered behind a section. */
export function FloatingField({ items = FIELD, className = "" }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {items.map(([kind, left, top, size, tone, dur], i) => (
        <div key={i} className="ob-float absolute opacity-80" style={{ left, top, "--fd": `${6 + (i % 4)}s`, "--fdl": `${-i * 0.9}s` }}>
          {kind === "cube" && <GlassCube size={size} tone={tone} duration={dur} />}
          {kind === "pyramid" && <Pyramid size={size} tone={tone} duration={dur} />}
          {kind === "torus" && <Torus size={size} tone={tone} duration={dur} />}
          {kind === "sphere" && <Sphere size={size} tone={tone} />}
        </div>
      ))}
    </div>
  );
}

const WHEEL_TRADES = ["Electrician", "Plumber", "Carpenter", "Painter", "AC Technician", "Cleaner", "Welder", "Locksmith", "Mason", "Gardener"];

/** A 3D wheel of job icons turning around a glass cube. Pauses on hover. */
export function TradeWheel({ trades }) {
  const items = WHEEL_TRADES.map((id) => trades.find((t) => t.id === id)).filter(Boolean);
  return (
    <div className="ob-wheel" role="img" aria-label={`A turning wheel of jobs: ${items.map((t) => t.id).join(", ")}`}>
      <div className="ob-wheel-floor" aria-hidden="true" />
      <div className="ob-wheel-tilt" aria-hidden="true">
        <span className="ob-wheel-rim" />
        <div className="ob-wheel-hub">
          <span className="ob-ring ob-ring-a" />
          <span className="ob-ring ob-ring-b" />
          <GlassCube size={96} duration={12} tone="violet" />
        </div>
        <div className="ob-wheel-spin">
          {items.map((t, i) => (
            <div key={t.id} className="ob-wheel-item" style={{ "--a": `${(360 / items.length) * i}deg` }}>
              <div className="ob-wheel-tile" style={{ "--trade-color": t.color, "--trade-on": t.onColor }}>
                <span className="ob-wheel-icon"><t.icon /></span>
                <span className="ob-wheel-label">{t.id}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
