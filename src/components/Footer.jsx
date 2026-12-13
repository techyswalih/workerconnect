import { Link } from "react-router-dom";

import Logo from "./Logo";
import RegionPicker, { LiveClock } from "./RegionPicker";
import { useRegion } from "../context/RegionContext";
import { MENTOR_EMAIL } from "../utils/supportKnowledge";

const column = "space-y-2.5 text-sm";
const link = "text-on-surface-variant transition-colors hover:text-neon-cyan";

export default function Footer() {
  const { region, rateSource } = useRegion();
  return (
    <footer className="mt-10 border-t border-neon-cyan/20 bg-surface-lowest/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Book a nearby electrician, plumber, carpenter, painter, AC technician or cleaner, and watch them arrive.
          </p>
        </div>

        <nav aria-label="For customers">
          <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">For customers</h3>
          <ul className={column}>
            <li><Link to="/workers" className={link}>Find workers</Link></li>
            <li><Link to="/signup" className={link}>Create an account</Link></li>
            <li><Link to="/login" className={link}>Log in</Link></li>
          </ul>
        </nav>

        <nav aria-label="For workers">
          <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">For workers</h3>
          <ul className={column}>
            <li><Link to="/worker-register" className={link}>Join as a worker</Link></li>
            <li><Link to="/login?as=worker" className={link}>Worker log in</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">Need help?</h3>
          <ul className={column}>
            <li className="text-muted">Tap the Help button for instant answers.</li>
            <li><Link to="/privacy" className={link}>Privacy policy</Link></li>
            <li><Link to="/delete-account" className={link}>Delete my account</Link></li>
            <li>
              <a href={`mailto:${MENTOR_EMAIL}`} className="font-mono font-bold text-neon-cyan hover:underline">
                {MENTOR_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-outline-variant px-4 py-5 text-sm text-muted sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <span>© {new Date().getFullYear()} WorkerConnect</span>
          <span className="text-center text-xs">
            {region.name} · prices in {region.currency} ({region.symbol}) · <LiveClock />
            {" · "}
            {rateSource === "live" ? "live exchange rates" : rateSource === "cached" ? "saved exchange rates" : "indicative exchange rates"}
          </span>
          <RegionPicker up />
        </div>
      </div>
    </footer>
  );
}
