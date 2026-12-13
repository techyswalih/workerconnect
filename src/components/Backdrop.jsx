/** Fixed holographic grid and drifting particles behind every page. */
const PARTICLES = [
  ["12%", "18%", "h-1.5 w-1.5 bg-neon-cyan text-neon-cyan", "0s"],
  ["78%", "24%", "h-2 w-2 bg-electric-blue text-electric-blue", "-2.2s"],
  ["32%", "78%", "h-1.5 w-1.5 bg-violet-glow text-violet-glow", "-4s"],
  ["88%", "56%", "h-2 w-2 bg-neon-cyan text-neon-cyan", "-1.2s"],
  ["56%", "10%", "h-1.5 w-1.5 bg-cyan-glow text-cyan-glow", "-3.4s"],
  ["6%", "62%", "h-2 w-2 bg-violet-glow text-violet-glow", "-5s"],
];

export default function Backdrop() {
  return (
    <>
      <div aria-hidden="true" className="holo-grid pointer-events-none fixed inset-0 -z-10 opacity-40" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {PARTICLES.map(([left, top, cls, delay], i) => (
          <span
            key={i}
            className={`particle absolute rounded-full ${cls}`}
            style={{ left, top, animationDelay: delay }}
          />
        ))}
      </div>
    </>
  );
}
