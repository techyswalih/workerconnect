import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEllipsisV, FaChevronDown } from "react-icons/fa";

import Logo from "./Logo";
import RegionPicker, { LiveClock } from "./RegionPicker";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/auth";
import { SECTORS, tradesIn } from "../utils/professions";

export default function Navbar() {
  const { user, profile, role } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [jobsOpen, setJobsOpen] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (event) => { if (event.key === "Escape") setJobsOpen(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const dashboard =
    role === "admin" ? "/admin" : role === "worker" ? "/worker-dashboard" : "/customer-dashboard";
  const firstName = (profile?.name || user?.email || "").split(/[ @]/)[0];

  const handleLogout = async () => {
    try {
      await logoutUser();
      setOpen(false);
      navigate("/");
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  const close = () => { setOpen(false); setJobsOpen(false); setOverflowOpen(false); };
  const linkClass = (mobile) => mobile
    ? "btn btn-soft w-full justify-start"
    : "rounded-full px-3.5 py-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-neon-cyan aria-[current=page]:bg-electric-blue aria-[current=page]:text-white aria-[current=page]:shadow-md";

  const jobsMenu = (mobile = false) => (
    <div className={mobile ? "w-full" : "relative"}>
      <button
        type="button"
        onClick={() => setJobsOpen((value) => !value)}
        aria-expanded={jobsOpen}
        aria-haspopup="true"
        className={`${mobile ? "btn btn-soft w-full justify-between" : "rounded-full px-3.5 py-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-neon-cyan"} inline-flex items-center gap-2`}
      >
        Jobs <FaChevronDown className={`text-xs transition-transform ${jobsOpen ? "rotate-180" : ""}`} />
      </button>
      {jobsOpen && (
        <div
          className={mobile
            ? "sheet-in mt-2 max-h-[65vh] space-y-4 overflow-y-auto rounded-xl border border-neon-cyan/30 bg-surface-lowest p-3"
            : "sheet-in absolute right-0 top-full z-50 mt-3 w-[min(780px,calc(100vw-2rem))] max-h-[72vh] overflow-y-auto rounded-2xl border border-neon-cyan/35 bg-[#080e1d]/[.98] p-5 shadow-[0_24px_70px_-18px_rgba(0,240,255,.28)] backdrop-blur-2xl"}
          role="menu"
          aria-label="Job categories"
        >
          {SECTORS.map((sector) => {
            const SectorIcon = sector.icon;
            return (
              <section key={sector.id} className="mb-4 last:mb-0">
                <div className="mb-2 flex items-center justify-between gap-3 border-b border-outline-variant pb-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-neon-cyan/25 bg-surface text-neon-cyan"><SectorIcon /></span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-on-surface">{sector.label}</h3>
                      <p className="hidden text-xs text-on-surface-variant sm:block">{sector.blurb}</p>
                    </div>
                  </div>
                  <Link to="/workers" onClick={close} className="shrink-0 text-xs font-bold text-neon-cyan underline">View all</Link>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {tradesIn(sector.id).map((trade) => {
                    const TradeIcon = trade.icon;
                    return (
                      <Link
                        key={trade.id}
                        role="menuitem"
                        to={`/workers?q=${encodeURIComponent(trade.id)}`}
                        onClick={close}
                        className="group flex min-w-0 items-center gap-3 rounded-xl border border-outline-variant bg-surface/75 p-2.5 transition hover:border-neon-cyan/60 hover:bg-surface"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-base" style={{ background: trade.color, color: trade.onColor }}><TradeIcon /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-on-surface group-hover:text-neon-cyan">{trade.id}</span>
                          <span className="block truncate text-[11px] text-on-surface-variant">{trade.blurb}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );

  const links = (mobile) => (
    <>
      {role !== "worker" && <NavLink to="/workers" onClick={close} className={linkClass(mobile)}>Find workers</NavLink>}
      {user ? (
        <>
          <NavLink to={dashboard} onClick={close} className={linkClass(mobile)}>{firstName ? `${firstName}'s dashboard` : "Dashboard"}</NavLink>
          <NavLink to="/notifications" onClick={close} className={linkClass(mobile)}>Notifications</NavLink>
          <NavLink to="/invoices" onClick={close} className={linkClass(mobile)}>Invoices</NavLink>
        </>
      ) : (
        <NavLink to="/login" end onClick={close} className={linkClass(mobile)}>Log in</NavLink>
      )}
    </>
  );

  const actions = (mobile) => user ? (
    <button onClick={handleLogout} className={`btn ${mobile ? "w-full" : "btn-sm"} btn-primary`}>Log out</button>
  ) : (
    <>
      <Link to="/signup" onClick={close} className={`btn ${mobile ? "w-full" : "btn-sm"} btn-primary`}>Sign up</Link>
      <Link to="/worker-register" onClick={close} className={`btn ${mobile ? "w-full" : "btn-sm"} btn-gold`}>Join as a worker</Link>
    </>
  );

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-7xl px-3 sm:px-6">
      <div className={`flex items-center justify-between gap-3 rounded-xl border bg-surface/80 px-3 py-2.5 backdrop-blur-xl transition-[box-shadow,border-color] duration-300 sm:px-4 ${scrolled ? "border-neon-cyan/45 shadow-[0_18px_40px_-14px_rgba(0,240,255,0.35)]" : "border-neon-cyan/30 shadow-2xl"}`}>
        <Logo />
        <div className="relative hidden md:block">
          <button type="button" onClick={() => { setOverflowOpen(v => !v); setJobsOpen(false); }}
            aria-label="More menu" aria-expanded={overflowOpen}
            className="grid h-10 w-10 place-items-center rounded-full border border-neon-cyan/35 bg-surface-lowest text-lg text-on-surface transition hover:border-neon-cyan hover:text-neon-cyan">
            <FaEllipsisV />
          </button>
          {overflowOpen && (
            <nav className="sheet-in absolute right-0 top-full z-50 mt-3 flex max-h-[78vh] w-[min(820px,calc(100vw-2rem))] flex-col gap-2 overflow-y-auto rounded-2xl border border-neon-cyan/35 bg-[#080e1d]/[.98] p-4 shadow-[0_24px_70px_-18px_rgba(0,240,255,.28)] backdrop-blur-2xl" aria-label="More navigation">
              {links(true)}
              {actions(true)}
            </nav>
          )}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <LiveClock className="hidden whitespace-nowrap font-mono text-xs font-semibold text-neon-cyan xl:inline" />
          <RegionPicker />
          {actions(false)}
        </div>
        <div className="relative">
          <button
            className="btn-soft grid h-10 w-10 place-items-center rounded-full border border-outline-variant hover:border-neon-cyan/60"
            onClick={() => { setOpen((v) => !v); setJobsOpen(false); }}
            aria-label="More menu"
            aria-expanded={open}
            aria-haspopup="true"
          >
            <FaEllipsisV />
          </button>
          {open && (
            <nav className="sheet-in absolute right-0 top-full z-50 mt-2 flex max-h-[82vh] w-[min(360px,calc(100vw-2rem))] flex-col gap-2 overflow-y-auto rounded-xl border border-neon-cyan/30 bg-surface/95 p-4 shadow-2xl backdrop-blur-xl" aria-label="More menu">
              <div className="mb-1 border-b border-outline-variant pb-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">Explore</div>
              {jobsMenu(true)}
              {links(true)}
              {actions(true)}
              <div className="mt-1 flex items-center justify-between rounded-xl border border-outline-variant bg-surface-lowest p-3">
                <LiveClock className="font-mono text-sm font-semibold text-neon-cyan" />
                <RegionPicker />
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
