import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaBars, FaTimes } from "react-icons/fa";

import Logo from "./Logo";
import RegionPicker, { LiveClock } from "./RegionPicker";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/auth";

export default function Navbar({ transparent = false }) {
  const { user, profile, role } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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

  const close = () => setOpen(false);

  /* Desktop: quiet links with a sliding underline. Mobile: big tappable buttons. */
  const links = (mobile) => {
    const text = mobile ? "btn btn-soft" : "navlink";
    return (
      <>
        {role !== "worker" && (
          <NavLink to="/workers" onClick={close} className={text}>
            Find workers
          </NavLink>
        )}

        {user ? (
          <>
            <NavLink to={dashboard} onClick={close} className={text}>
              {firstName ? `${firstName}'s dashboard` : "Dashboard"}
            </NavLink>
            <NavLink to="/notifications" onClick={close} className={text}>Notifications</NavLink>
            <NavLink to="/invoices" onClick={close} className={text}>Invoices</NavLink>
            <button onClick={handleLogout} className={`btn ${mobile ? "" : "btn-sm"} btn-primary`}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" end onClick={close} className={text}>
              Log in
            </NavLink>
            <Link to="/signup" onClick={close} className={`btn ${mobile ? "" : "btn-sm"} btn-primary`}>
              Sign up
            </Link>
            <Link to="/worker-register" onClick={close} className={`btn ${mobile ? "" : "btn-sm"} btn-gold`}>
              Join as a worker
            </Link>
          </>
        )}
      </>
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 h-16 border-b backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-line bg-white/85 shadow-lift"
          : transparent
            ? "border-transparent bg-paper/60"
            : "border-line bg-white/90"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links(false)}
          <LiveClock className="hidden whitespace-nowrap text-xs font-semibold text-muted xl:inline" />
          <RegionPicker />
        </nav>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {open && (
        <nav
          className="sheet-in absolute inset-x-0 top-16 flex flex-col gap-2 border-b border-line bg-white p-4 shadow-lift md:hidden"
          aria-label="Main"
        >
          {links(true)}
          <div className="mt-1 flex items-center justify-between rounded-xl bg-paper p-3">
            <LiveClock className="text-sm font-semibold text-muted" />
            <RegionPicker />
          </div>
        </nav>
      )}
    </header>
  );
}
