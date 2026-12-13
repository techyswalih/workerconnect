import { Link } from "react-router-dom";
import { AUTH_THEMES } from "../utils/authTheme";

/** Customer / Worker switch shown above every auth form. */
export default function RoleTabs({ active, customerTo, workerTo }) {
  const base = "flex-1 rounded-full px-4 py-2.5 text-center text-sm font-bold transition-colors";
  const idle = "text-muted hover:text-ink";

  return (
    <nav aria-label="Account type" className="mb-7 flex gap-1 rounded-full border border-outline-variant bg-surface-lowest p-1">
      <Link
        to={customerTo}
        aria-current={active === "customer" ? "page" : undefined}
        className={`${base} ${active === "customer" ? AUTH_THEMES.customer.tab : idle}`}
      >
        I'm a customer
      </Link>
      <Link
        to={workerTo}
        aria-current={active === "worker" ? "page" : undefined}
        className={`${base} ${active === "worker" ? AUTH_THEMES.worker.tab : idle}`}
      >
        I'm a worker
      </Link>
    </nav>
  );
}
