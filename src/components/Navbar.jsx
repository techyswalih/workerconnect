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
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [jobsOpen, setJobsOpen] = useState(false);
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

  const handleLogout = async () => {
    try {
      await logoutUser();
      setOpen(false);
      navigate("/");
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  const close = () => { setOpen(false); setJobsOpen(false); };
  const linkClass = (mobile) => mobile
    ? "flex min-h-11 w-full items-center rounded-xl border border-white/15 bg-white/[.045] px-4 py-3 text-left text-sm font-semibold !text-white shadow-sm transition hover:border-white/45 hover:bg-white/10"
    : "rounded-full px-3.5 py-1.5 text-sm font-semibold !text-white/80 transition-colors hover:!text-white aria-[current=page]:bg-white aria-[current=page]:!text-black";

  const jobsMenu = (mobile = false) => (
    <div className={mobile ? "w-full" : "relative"}>
      <button
        type="button"
        onClick={() => setJobsOpen((value) => !value)}
        aria-expanded={jobsOpen}
        aria-haspopup="true"
        className={`${mobile ? "flex min-h-11 w-full items-center justify-between rounded-xl border border-white/20 bg-white/[.06] px-4 py-3 text-white" : "rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-semibold text-white/85 transition hover:border-white/50 hover:text-white"} inline-flex items-center gap-2`}
      >
        Jobs <FaChevronDown className={`text-xs transition-transform ${jobsOpen ? "rotate-180" : ""}`} />
      </button>
      {jobsOpen && (
        <div
          className={mobile
            ? "sheet-in mt-2 max-h-[65vh] space-y-4 overflow-y-auto rounded-xl border border-white/20 bg-[#080808] p-3 text-white shadow-2xl"
            : "sheet-in absolute right-0 top-full z-50 mt-3 w-[min(780px,calc(100vw-2rem))] max-h-[72vh] overflow-y-auto rounded-2xl border border-white/20 bg-[#080808] p-5 text-white shadow-2xl backdrop-blur-2xl"}
          role="menu"
          aria-label="Job categories"
        >
          {SECTORS.map((sector) => {
            const SectorIcon = sector.icon;
            return (
              <section key={sector.id} className="mb-4 last:mb-0">
                <div className="mb-2 flex items-center justify-between gap-3 border-b border-white/15 pb-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/20 bg-white/10 text-white"><SectorIcon /></span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-white">{sector.label}</h3>
                      <p className="hidden text-xs text-white/60 sm:block">{sector.blurb}</p>
                    </div>
                  </div>
                  <Link to="/workers" onClick={close} className="shrink-0 text-xs font-bold text-white underline underline-offset-4 hover:text-white/70">View all</Link>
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
                        className="group flex min-w-0 items-center gap-3 rounded-xl border border-white/15 bg-white/[.035] p-2.5 text-white transition hover:border-white/50 hover:bg-white/10"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-base" style={{ background: trade.color, color: trade.onColor }}><TradeIcon /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-white group-hover:text-white">{trade.id}</span>
                          <span className="block truncate text-[11px] text-white/60">{trade.blurb}</span>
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
    <header className="sticky top-3 z-[100] mx-auto w-full max-w-7xl px-3 sm:px-6">
      <div className={`relative isolate flex items-center justify-between gap-3 rounded-xl border bg-[#080808] px-3 py-2.5 shadow-2xl backdrop-blur-xl transition-[box-shadow,border-color] duration-300 sm:px-4 ${scrolled ? "border-white/35 shadow-[0_18px_40px_-14px_rgba(255,255,255,.12)]" : "border-white/20"}`}>
        <Logo />

        {user && (
          <Link to={dashboard} onClick={close}
            className="ml-auto inline-flex min-h-10 items-center justify-center rounded-full border border-white/35 bg-white px-4 text-xs font-extrabold text-black shadow-sm transition hover:bg-white/85 sm:px-5 sm:text-sm">
            Open Dashboard
          </Link>
        )}

        <div className="hidden items-center gap-2 md:flex">
          <LiveClock className="hidden whitespace-nowrap font-mono text-xs font-semibold text-white/75 xl:inline" />
          <RegionPicker />
          {actions(false)}
        </div>

        <div className="relative ml-1 shrink-0">
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black text-white transition hover:border-white hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onClick={() => { setOpen((v) => !v); setJobsOpen(false); }}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-haspopup="true"
          >
            <FaEllipsisV />
          </button>
          {open && (
            <nav
              className="sheet-in absolute right-0 top-full z-[120] mt-2 flex max-h-[min(78vh,640px)] w-[min(320px,calc(100vw-1.5rem))] flex-col gap-2 overflow-y-auto overscroll-contain rounded-2xl border border-white/25 bg-[#050505] p-4 text-white shadow-[0_24px_80px_rgba(0,0,0,.9)]"
              aria-label="WorkerConnect navigation"
            >
              <div className="mb-1 border-b border-white/20 pb-3 text-xs font-bold uppercase tracking-widest text-white/70">
                Explore WorkerConnect
              </div>
              {jobsMenu(true)}
              {links(true)}
              {user && (
                <Link to={dashboard} onClick={close}
                  className="flex min-h-11 w-full items-center rounded-xl border border-white/30 bg-white px-4 py-3 text-left text-sm font-extrabold text-black transition hover:bg-white/85">
                  Open Dashboard
                </Link>
              )}
              {actions(true)}
              <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[.04] p-3">
                <LiveClock className="font-mono text-sm font-semibold text-white/80" />
                <RegionPicker />
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
