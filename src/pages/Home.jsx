
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBolt, FaCube, FaSearch, FaShieldAlt, FaSatelliteDish, FaRupeeSign } from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useRegion } from "../context/RegionContext";
import { PLATFORM_COMMISSION_RATE } from "../utils/fees";
import Reveal from "../components/Reveal";
import Tilt from "../components/Tilt";
import { FloatingCubes } from "../components/Objects3D";
import Stars from "../components/StarRating";
import { TRADES } from "../utils/professions";

const ROUTE = "M 85 310 L 145 310 L 145 265 L 365 265 L 365 110 L 430 110";

const BUILDINGS = [
  { left: 34, top: 28, w: 78, h: 58, z: 64 },
  { left: 185, top: 26, w: 135, h: 60, z: 88 },
  { left: 185, top: 145, w: 68, h: 84, z: 112 },
  { left: 274, top: 150, w: 64, h: 78, z: 54 },
  { left: 405, top: 155, w: 82, h: 74, z: 76 },
  { left: 190, top: 292, w: 130, h: 56, z: 48 },
];

const BEACONS = [
  { label: "Verified Electrician", left: 55, top: 294, z: 56, border: "border-neon-cyan", live: true },
  { label: "Nearby Plumber", left: 300, top: 38, z: 96, border: "border-cyan-glow" },
  { label: "Carpenter", left: 378, top: 278, z: 64, border: "border-warning" },
];

const CAMERAS = [
  { id: "iso", label: "3D Iso", cls: "" },
  { id: "follow", label: "Follow", cls: "cam-follow" },
  { id: "top", label: "Radar", cls: "cam-top" },
];

/** Original isometric live-location city demo restored for the homepage. */
function CityMap() {
  const [camera, setCamera] = useState("iso");
  return (
    <section className="wc-city-card w-full overflow-hidden rounded-[26px] border border-white/15 bg-[#090909] p-3 shadow-[0_24px_80px_rgba(0,0,0,.65)] sm:p-4" aria-label="WorkerConnect 3D location map demonstration">
      <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.035] p-2">
        <span className="flex items-center gap-2 px-2 text-[10px] font-bold uppercase tracking-[.2em] text-white/60"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/> Location network · Demo</span>
        <div className="flex gap-1.5" role="group" aria-label="Map camera controls">
          {CAMERAS.map((item) => (
            <button key={item.id} type="button" onClick={() => setCamera(item.id)} aria-pressed={camera===item.id}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${camera===item.id ? "border-white/50 bg-white text-black shadow-[0_0_18px_rgba(255,255,255,.16)]" : "border-white/15 bg-black text-white/80 hover:border-white/50 hover:text-white"}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="wc-city-stage relative h-[330px] overflow-hidden rounded-2xl border border-white/10 bg-[#030303] sm:h-[440px]">
        <div className="wc-city-grid absolute inset-0 opacity-80" />
        <div className={`wc-city-plane wc-city-${camera} absolute left-1/2 top-1/2`}>
          <div className="wc-city-road wc-road-a"/><div className="wc-city-road wc-road-b"/><div className="wc-city-road wc-road-c"/>
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width="500" height="360" viewBox="0 0 500 360" aria-hidden="true">
            <path d={ROUTE} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="13" strokeLinecap="round"/>
            <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="12 9" strokeLinecap="round" className="wc-route-dash"/>
          </svg>
          {BUILDINGS.map((b, i) => (
            <div key={i} className="wc-city-building" style={{left:`${b.left}px`,top:`${b.top}px`,width:`${b.w}px`,height:`${b.h}px`,"--h":`${b.z}px`}}>
              <span className="wc-city-roof"/><span className="wc-city-front"/><span className="wc-city-side"/>
            </div>
          ))}
          <span className="wc-city-pulse wc-pulse-a"/><span className="wc-city-pulse wc-pulse-b"/>
        </div>
        {BEACONS.map((marker) => <div key={marker.label} className="wc-city-marker" style={{left:`${marker.left/5}%`,top:`${marker.top/3.6}%`}}><span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/>{marker.label}</div>)}
        <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/80 px-3 py-2 text-[10px] font-semibold tracking-wide text-white/60 backdrop-blur">3D CITY VIEW <span className="mx-1 text-white/25">·</span> SAMPLE WORKER POSITIONS</div>
      </div>
    </section>
  );
}

/** Keep the rotating trade-card sculpture as a separate homepage feature. */
function TradeOrbit() {
  const orbitTrades = ["Electrician", "Carpenter", "Cleaner", "Welder", "Plumber", "Locksmith"]
    .map((id) => TRADES.find((trade) => trade.id === id)).filter(Boolean);
  return (
    <div className="trade-orbit relative mx-auto flex h-[340px] w-full max-w-[620px] items-center justify-center overflow-hidden sm:h-[440px]"
      role="img" aria-label="Spinning three-dimensional WorkerConnect service cards for electrician, carpenter, cleaner, welder, plumber and locksmith">
      <div className="trade-orbit-glow absolute inset-x-8 bottom-5 h-16 rounded-full" />
      <div className="trade-orbit-ring absolute inset-0">
        {orbitTrades.map((trade, index) => {
          const Icon = trade.icon;
          return (
            <div key={trade.id} className={`trade-orbit-card trade-orbit-card-${index + 1}`}
              style={{ "--trade-color": trade.color, "--trade-on": trade.onColor }}>
              <span className="trade-orbit-icon"><Icon /></span>
              <span className="trade-orbit-label">{trade.id}</span>
            </div>
          );
        })}
      </div>
      <div className="trade-orbit-center">
        <span className="text-4xl text-white"><FaCube /></span>
        <span className="mt-2 text-sm font-extrabold text-white">WorkerConnect</span>
      </div>
      <span className="trade-orbit-particle trade-orbit-particle-a" />
      <span className="trade-orbit-particle trade-orbit-particle-b" />
    </div>
  );
}

const STEPS = [
  {
    title: "Pick someone nearby",
    body: "Filter by trade and see who's closest, with daily rates up front.",
    icon: FaSearch,
  },
  {
    title: "Send a request",
    body: "Your location goes with it, so the worker knows where to come. They accept or decline.",
    icon: FaSatelliteDish,
  },
  {
    title: "Follow them live",
    body: "After they accept, their car moves on your map with a live arrival time.",
    icon: FaCube,
  },
];

const eyebrow = "font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan";

function Home() {
  const { money: rupees } = useRegion();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/workers?q=${encodeURIComponent(q)}` : "/workers");
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main>
        {/* ------------------------------ hero ------------------------------ */}
        <div className="relative">
        <FloatingCubes />
        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:pb-24 lg:pt-20">
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <div className="rise inline-flex items-center gap-2 rounded-full border border-neon-cyan/40 bg-surface/85 px-4 py-1.5 shadow-lg backdrop-blur-md">
              <span className="live-dot h-2.5 w-2.5 rounded-full" style={{ background: "#16A34A" }} aria-hidden="true" />
              <span className="font-mono text-xs font-semibold text-neon-cyan">LIVE 3D DISPATCH • WORKERS ONLINE</span>
            </div>

            <h1 className="rise text-3d text-balance text-4xl font-extrabold leading-[1.08] text-on-surface sm:text-5xl lg:text-[3.7rem]" style={{ "--d": "100ms" }}>
              Book a worker. Watch them arrive.
            </h1>

            <p className="rise max-w-prose text-lg text-on-surface-variant" style={{ "--d": "200ms" }}>
              Electricians, plumbers, carpenters and painters nearby. Send a request, and follow your worker on the
              3D map from the moment they accept.
            </p>

            <form onSubmit={search} className="rise flex w-full max-w-xl gap-2" role="search" style={{ "--d": "300ms" }}>
              <div className="relative flex-1">
                <FaSearch
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neon-cyan"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What do you need? Try “plumber”"
                  aria-label="What do you need?"
                  className="field h-14 pl-11 text-base"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg h-14">
                Find workers
              </button>
            </form>



            <p className="rise text-sm text-on-surface-variant" style={{ "--d": "540ms" }}>
              Work as a tradesperson?{" "}
              <Link to="/worker-register" className="font-bold text-neon-cyan underline">
                Join as a worker
              </Link>{" "}
              and get requests from customers near you.
            </p>
          </div>

          <div className="rise lg:col-span-7" style={{ "--d": "200ms" }}>
            <CityMap />
          </div>
        </section>
        </div>

        <section className="border-b border-white/10 bg-black/70 px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-7xl text-center">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.24em] text-white/45">Explore local expertise</p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">Every skill. One place.</h2>
            <TradeOrbit />
          </div>
        </section>

        {/* --------------------------- how it works --------------------------- */}
        <section className="border-y border-neon-cyan/15 bg-surface-lowest/60 py-20 backdrop-blur-sm">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <p className={eyebrow}>Protocol</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
                From request to doorstep in three steps
              </h2>
            </Reveal>

            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 130} className="relative">
                  <Tilt max={7} className="h-full"><div className="panel-3d h-full p-6">
                    <div className="flex items-center justify-between">
                      <span className="tile3d grid h-12 w-12 place-items-center rounded-xl bg-electric-blue text-xl text-white">
                        <s.icon aria-hidden="true" />
                      </span>
                      <span className="stat-3d font-display text-4xl font-extrabold text-neon-cyan/80">0{i + 1}</span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 text-on-surface-variant">{s.body}</p>
                  </div></Tilt>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------ reviews ------------------------------ */}
        <section className="border-y border-neon-cyan/15 bg-surface-lowest/60 py-20 backdrop-blur-sm">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <p className={eyebrow}>Trust layer</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                Read what other customers said before you book
              </h2>
              <p className="mt-4 max-w-lg text-lg text-on-surface-variant">
                Every worker shows an average star rating. Tap it to read each review, see how the ratings are
                spread, and sort by newest, highest or lowest. Only customers who finished a job can leave one.
              </p>
            </Reveal>

            <Reveal delay={150}>
              <div className="panel-3d mx-auto max-w-md p-6" aria-label="Example of a worker's rating breakdown" role="img">
                <p className="mb-4 font-mono text-xs font-bold text-neon-cyan">EXAMPLE</p>
                <div className="flex items-center gap-5">
                  <div>
                    <p className="stat-3d font-display text-5xl font-extrabold leading-none text-neon-cyan">4.6</p>
                    <div className="mt-2">
                      <Stars value={4.6} size={18} />
                    </div>
                  </div>
                  <ul className="flex-1 space-y-1.5" aria-hidden="true">
                    {[78, 14, 5, 2, 1].map((pct, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs">
                        <span className="w-5 font-bold">{5 - i}★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-high">
                          <span
                            className="block h-full rounded-full"
                            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#2563EB,#00F0FF)", boxShadow: "0 0 10px #00F0FF" }}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ----------------------------- for workers ----------------------------- */}
        <section className="px-4 py-20 sm:px-6">
          <Reveal className="mx-auto max-w-7xl">
            <div className="panel-3d relative grid gap-10 overflow-hidden p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center" style={{ borderColor: "rgb(167 139 250 / .5)" }}>
              <span aria-hidden="true" className="ambient -right-20 -top-24 h-72 w-72 bg-violet-accent/40" />
              <div className="relative">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-violet-glow">Command centre</p>
                <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                  Are you a tradesperson? Let the jobs come to you.
                </h2>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to="/worker-register" className="btn btn-plum btn-lg">
                    Join as a worker
                  </Link>
                  <Link to="/login?as=worker" className="btn btn-outline btn-lg">
                    Worker log in
                  </Link>
                </div>
              </div>

              <ul className="relative space-y-5 text-on-surface-variant">
                <li className="flex gap-3">
                  <FaRupeeSign className="mt-1 shrink-0 text-violet-glow" aria-hidden="true" />
                  <span>
                    <b className="block font-display text-lg text-on-surface">Set your own daily rate</b>
                    Customers see it before they book, so there's no haggling over the phone.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaBolt className="mt-1 shrink-0 text-violet-glow" aria-hidden="true" />
                  <span>
                    <b className="block font-display text-lg text-on-surface">Accept only what suits you</b>
                    Every request is yours to accept or decline.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaShieldAlt className="mt-1 shrink-0 text-violet-glow" aria-hidden="true" />
                  <span>
                    <b className="block font-display text-lg text-on-surface">Share your location only when it matters</b>
                    We use it for jobs you've accepted, and stop when the job ends.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaRupeeSign className="mt-1 shrink-0 text-violet-glow" aria-hidden="true" />
                  <span>
                    <b className="block font-display text-lg text-on-surface">{(PLATFORM_COMMISSION_RATE * 100).toFixed(0)}% commission per completed job</b>
                    Nothing to pay to join, and nothing is charged until a job is finished.
                  </span>
                </li>
              </ul>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
