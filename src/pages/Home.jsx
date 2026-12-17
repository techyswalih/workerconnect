
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBolt, FaCube, FaSearch, FaShieldAlt, FaSatelliteDish, FaRupeeSign, FaRoute, FaUserCheck } from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { PLATFORM_COMMISSION_RATE } from "../utils/fees";
import Reveal from "../components/Reveal";
import Tilt from "../components/Tilt";
import LocationNetworkMap from "../components/LocationNetworkMap";
import { TradeOrbit } from "../components/Objects3D";
import { GlassCube, Pyramid, Torus, Coin, Sphere, Pillar, FloatingField } from "../components/Obsidian3D";
import Stars from "../components/StarRating";
import { TRADES } from "../utils/professions";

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

const FEATURED = ["Electrician", "Plumber", "Carpenter", "Painter", "AC Technician", "Cleaner", "Welder", "Locksmith"]
  .map((id) => TRADES.find((t) => t.id === id))
  .filter(Boolean);

const WHY = [
  { title: "Live arrival", body: "Watch their car move toward you with an ETA.", icon: FaRoute, h: 150, tone: "cyan" },
  { title: "Verified workers", body: "Workers verify their identity before taking jobs.", icon: FaUserCheck, h: 120, tone: "violet" },
  { title: "Rates up front", body: "See each worker's daily rate before you book.", icon: FaRupeeSign, h: 170, tone: "cyan" },
  { title: "Real reviews", body: "Only customers who finished a job can rate.", icon: FaShieldAlt, h: 100, tone: "violet" },
];

const eyebrow = "font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan";

function Home() {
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
        <FloatingField />
        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:pb-24 lg:pt-20">
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <h1 className="rise ob-text-3d text-balance text-4xl font-extrabold leading-[1.08] text-on-surface sm:text-5xl lg:text-[3.7rem]" style={{ "--d": "100ms" }}>
              Book a worker. Watch them arrive.
            </h1>

            <p className="rise max-w-prose text-lg text-on-surface-variant" style={{ "--d": "200ms" }}>
              Electricians, plumbers, carpenters and painters nearby. Send a request, and follow your worker on the
              live map from the moment they accept.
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
            <LocationNetworkMap />
          </div>
        </section>
        </div>

        {/* ------------------------------ trades ------------------------------ */}
        <section className="relative overflow-hidden border-b border-white/10 py-20">
          <FloatingField items={[["torus", "4%", "10%", 60, "violet", 12], ["cube", "92%", "70%", 40, "cyan", 15], ["sphere", "88%", "8%", 22, "violet"]]} />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal className="text-center">
              <p className={eyebrow}>Explore local expertise</p>
              <h2 className="ob-text-3d mt-2 text-3xl font-extrabold sm:text-4xl">Every skill. One place.</h2>
              <p className="mx-auto mt-3 max-w-xl text-on-surface-variant">Watch the wheel, or hover a tile below to see what each trade covers.</p>
            </Reveal>
            <TradeOrbit />
            <ul className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {FEATURED.map((t, i) => (
                <Reveal as="li" key={t.id} delay={i * 60}>
                  <Link to={`/workers?q=${encodeURIComponent(t.id)}`} className="ob-flip block h-44" aria-label={`Find ${t.id}s: ${t.blurb}`}>
                    <div className="ob-flip-inner">
                      <div className="ob-flip-face" style={{ "--trade-color": t.color, "--trade-on": t.onColor }}>
                        <span className="ob-trade-icon"><t.icon aria-hidden="true" /></span>
                        <span className="font-display text-base font-bold text-on-surface">{t.id}</span>
                      </div>
                      <div className="ob-flip-face ob-flip-back">
                        <span className="text-sm text-on-surface-variant">{t.blurb}</span>
                        <span className="font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">Find nearby →</span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------- how it works --------------------------- */}
        <section className="border-y border-neon-cyan/15 bg-surface-lowest/60 py-20 backdrop-blur-sm">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <p className={eyebrow}>How it works</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
                From request to doorstep in three steps
              </h2>
            </Reveal>

            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 130} className="relative">
                  <Tilt max={7} className="h-full"><div className="panel-3d h-full p-6">
                    <div className="flex items-center justify-between">
                      <span className="ob-step-cube">
                        {i === 1 ? <Pyramid size={46} tone="violet" duration={10} /> : <GlassCube size={44} tone={i === 0 ? "cyan" : "violet"} duration={10 + i * 2} />}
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

        {/* ------------------------------ why us ------------------------------ */}
        <section className="relative overflow-hidden py-20">
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal className="text-center">
              <p className={eyebrow}>Why WorkerConnect</p>
              <h2 className="ob-text-3d mx-auto mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">Built to get someone to your door</h2>
            </Reveal>
            <ul className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
              {WHY.map((w, i) => (
                <Reveal as="li" key={w.title} delay={i * 120} className="flex flex-col items-center text-center">
                  <Pillar height={w.h} tone={w.tone}><w.icon /></Pillar>
                  <h3 className="mt-6 font-display text-lg font-bold">{w.title}</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">{w.body}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------ reviews ------------------------------ */}
        <section className="border-y border-neon-cyan/15 bg-surface-lowest/60 py-20 backdrop-blur-sm">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <p className={eyebrow}>Reviews</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                Read what other customers said before you book
              </h2>
              <p className="mt-4 max-w-lg text-lg text-on-surface-variant">
                Every worker shows an average star rating. Tap it to read each review, see how the ratings are
                spread, and sort by newest, highest or lowest. Only customers who finished a job can leave one.
              </p>
            </Reveal>

            <Reveal delay={150} className="relative">
              <Coin size={84} icon="star" className="absolute -top-10 right-4 z-10 sm:right-10" />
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
                            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#6d5fae,#e2e8f0)", boxShadow: "0 0 10px #c4b5fd" }}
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
              <Torus size={110} tone="violet" duration={14} className="absolute -bottom-8 -left-8 opacity-60" />
              <Sphere size={22} tone="cyan" className="absolute right-10 top-8" />
              <div className="relative">
                <Coin size={72} className="mb-6" />
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-violet-glow">For workers</p>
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
