import { FaCheckCircle } from "react-icons/fa";

import Logo from "./Logo";
import { AUTH_THEMES } from "../utils/authTheme";

/** Orbiting shield: the "secure gateway" visual from the Stitch login screens. */
function Shield({ glow, glow2 }) {
  return (
    <div
      className="relative grid h-36 w-36 place-items-center rounded-2xl border border-neon-cyan/45 bg-surface/80 shadow-2xl backdrop-blur-xl"
      style={{ borderColor: `${glow}73` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 128 128" className="h-28 w-28">
        <defs>
          <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={glow} />
            <stop offset="100%" stopColor={glow2} />
          </linearGradient>
        </defs>
        <g className="orbit-spin">
          <circle cx="64" cy="64" r="52" fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="10 8" />
          <circle cx="64" cy="12" r="4" fill={glow} />
        </g>
        <path d="M64 24 L94 36 V64 C94 84 78 98 64 104 C50 98 34 84 34 64 V36 Z" fill="#111C38" stroke="url(#shieldGrad)" strokeWidth="3" />
        <path d="M56 64 L62 70 L74 56" fill="none" stroke={glow} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Split layout used by Login, Signup and Worker registration. */
export default function AuthShell({
  theme = "customer",
  title,
  subtitle,
  asideTitle,
  asidePoints = [],
  tabs,
  footer,
  wide = false,
  children,
}) {
  const t = AUTH_THEMES[theme];

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* ---------- floating header ---------- */}
      <header className="sticky top-3 z-40 mx-auto w-full max-w-7xl px-3 sm:px-6">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-neon-cyan/35 bg-surface/85 px-3 py-2.5 shadow-2xl backdrop-blur-xl sm:px-4">
          <Logo />
          <span
            className="hidden items-center gap-1.5 rounded-full border border-neon-cyan/35 bg-surface-lowest px-3 py-1 font-mono text-sm font-semibold sm:inline-flex"
            style={{ color: t.glow }}
          >
            {t.chip}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:py-12">
        <div className={`grid w-full items-center gap-8 lg:gap-10 ${wide ? "lg:grid-cols-12" : "lg:grid-cols-12"}`}>
          {/* ---------- visual side ---------- */}
          <div
            className={`flex flex-col items-center gap-4 text-center lg:items-start lg:text-left ${
              wide ? "lg:col-span-4" : "lg:col-span-5"
            }`}
          >
            <Shield glow={t.glow} glow2={t.glow2} />
            <span
              className="rounded-full border bg-surface-high px-3 py-1 text-xs font-semibold tracking-wider"
              style={{ color: t.glow, borderColor: `${t.glow}66` }}
            >
              {t.badge}
            </span>
            <h2 className="text-3d font-display text-3xl font-extrabold leading-tight md:text-4xl">{asideTitle}</h2>
            <ul className="hidden space-y-3 lg:block">
              {asidePoints.map((p) => (
                <li key={p} className={`flex items-start gap-3 ${t.soft}`}>
                  <FaCheckCircle className={`mt-1 shrink-0 ${t.check}`} aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- holographic form panel ---------- */}
          <section
            className={`panel-3d p-5 sm:p-8 ${wide ? "lg:col-span-8" : "lg:col-span-7"}`}
            style={{ borderColor: `${t.glow}73` }}
          >
            {tabs}

            <div className="mb-6 flex items-center justify-between gap-3 border-b border-outline-variant pb-4">
              <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h1>
              <span className="hidden font-mono text-xs font-semibold text-ok sm:inline">TLS 1.3 • Firebase Auth</span>
            </div>
            {subtitle && <p className="-mt-2 mb-5 text-on-surface-variant">{subtitle}</p>}

            <div>{children}</div>

            {footer && (
              <div className="mt-6 border-t border-outline-variant pt-5 text-sm text-on-surface-variant">{footer}</div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
