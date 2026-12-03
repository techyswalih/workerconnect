import { FaCheckCircle } from "react-icons/fa";

import Logo from "./Logo";
import { AUTH_THEMES } from "../utils/authTheme";
import { TRADES } from "../utils/professions";

const TILT = [-8, 6, -4, 9, -7, 5];

/** A bunch of tilted trade tiles: the colourful heart of the auth pages. */
function Tiles({ size = "lg" }) {
  const dims = size === "lg" ? "h-[4.5rem] w-[4.5rem] rounded-2xl text-3xl" : "h-12 w-12 rounded-xl text-xl";
  return (
    <div className="flex flex-wrap gap-3" aria-hidden="true">
      {TRADES.slice(0, 6).map((t, i) => (
        <span
          key={t.id}
          className={`tile3d grid place-items-center ${dims}`}
          style={{ background: t.color, color: t.onColor, transform: `rotate(${TILT[i]}deg)` }}
        >
          <t.icon />
        </span>
      ))}
    </div>
  );
}

function Shapes({ classes }) {
  return classes.map((c) => (
    <span key={c} aria-hidden="true" className={`pointer-events-none absolute rounded-full opacity-90 ${c}`} />
  ));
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
    <div className="grid min-h-screen bg-paper lg:grid-cols-[5fr_6fr]">
      {/* ---------- desktop side panel ---------- */}
      <aside className={`relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between ${t.aside}`}>
        <Shapes classes={t.shapes} />

        <div className="relative z-10">
          <Logo light />
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-5xl font-extrabold leading-[1.05]">{asideTitle}</h2>
          <ul className="mt-8 space-y-4">
            {asidePoints.map((p) => (
              <li key={p} className={`flex items-start gap-3 text-lg ${t.soft}`}>
                <FaCheckCircle className={`mt-1 shrink-0 ${t.check}`} aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10">
          <Tiles />
        </div>
      </aside>

      {/* ---------- mobile header band ---------- */}
      <header className={`relative overflow-hidden rounded-b-[2rem] px-5 pb-8 pt-5 text-white lg:hidden ${t.aside}`}>
        <Shapes classes={t.shapes.slice(0, 2).map((c) => c.replace(/h-\d+ w-\d+/, "h-32 w-32"))} />
        <div className="relative z-10 space-y-5">
          <Logo light />
          <Tiles size="sm" />
        </div>
      </header>

      {/* ---------- form ---------- */}
      <main className="flex items-start justify-center px-4 py-8 sm:px-8 lg:items-center lg:py-12">
        <div
          className={`w-full rounded-3xl bg-white p-6 shadow-lift ring-1 ring-line sm:p-9 ${
            wide ? "max-w-2xl" : "max-w-md"
          }`}
        >
          {tabs}

          <h1 className={`text-3xl font-extrabold sm:text-4xl ${t.title}`}>{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 border-t border-line pt-5 text-sm text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
