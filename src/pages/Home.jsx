import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBolt, FaChevronRight, FaMapMarkerAlt, FaSearch } from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useRegion } from "../context/RegionContext";
import { PLATFORM_FEE } from "../utils/fees";
import Reveal from "../components/Reveal";
import Stars from "../components/StarRating";
import Tilt from "../components/Tilt";
import { SECTORS, TRADES, tradesIn } from "../utils/professions";

const ROUTE = "M70 385 C 150 385, 150 275, 245 270 S 350 160, 440 105";
const LOOP_SECONDS = 9;

/**
 * The page's one big moment: a worker driving to a customer, with the same
 * live ETA a customer gets after booking.
 */
function TrackingArt() {
  const reduceMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setTick((t) => (t + 1) % LOOP_SECONDS), 1000);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const eta = reduceMotion ? 6 : LOOP_SECONDS - tick;

  return (
    <Tilt max={8} className="mx-auto w-full max-w-[560px]">
      <div
        className="relative aspect-[520/460]"
        style={{ transformStyle: "preserve-3d", transform: "rotateX(9deg) rotateY(-13deg)" }}
        role="img"
        aria-label="Illustration: a worker's car driving along a route to a customer's home, with a live arrival time"
      >
        {/* ground shadow */}
        <div
          aria-hidden="true"
          className="absolute -bottom-8 left-10 right-10 h-10 rounded-full bg-lagoon-900/35 blur-2xl"
          style={{ transform: "translateZ(-40px)" }}
        />

        {/* the map floor */}
        <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-[#0a0a0a] shadow-float ring-1 ring-line">
          <svg viewBox="0 0 520 460" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* water + parks */}
        <path d="M-10 40 C 90 20, 120 110, 220 100 S 330 20, 530 40 L 530 -10 L -10 -10 Z" fill="#2a2208" />
        <rect x="300" y="300" width="190" height="120" rx="26" fill="#17130a" />
        <rect x="30" y="150" width="120" height="80" rx="20" fill="#17130a" />

        {/* streets */}
        <g stroke="#3a3012" strokeLinecap="round" fill="none">
          <path d="M-10 250 L 530 210" strokeWidth="16" />
          <path d="M180 -10 L 230 470" strokeWidth="14" />
          <path d="M390 -10 L 350 470" strokeWidth="12" />
          <path d="M-10 330 L 530 360" strokeWidth="10" />
          <path d="M60 120 L 480 160" strokeWidth="8" />
        </g>

        {/* route: white casing, teal line */}
        <path d={ROUTE} fill="none" stroke="#3a3012" strokeWidth="18" strokeLinecap="round" />
        <path d={ROUTE} fill="none" stroke="#d4af37" strokeWidth="9" strokeLinecap="round" />

        {/* start */}
        <circle cx="70" cy="385" r="9" fill="#fff" stroke="#d4af37" strokeWidth="5" />

        {/* customer */}
        <circle
          cx="440"
          cy="105"
          r="14"
          fill="#d4af37"
          opacity="0.5"
          className="pulse-ring"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
        <circle cx="440" cy="105" r="11" fill="#d4af37" stroke="#fff" strokeWidth="5" />

        {/* the car */}
        <g transform={reduceMotion ? "translate(245 270)" : undefined}>
          {!reduceMotion && (
            <animateMotion dur={`${LOOP_SECONDS}s`} repeatCount="indefinite" rotate="auto" path={ROUTE} />
          )}
          <circle r="24" fill="#d4af37" opacity="0.3" />
          <path
            d="M14 0 L6 -8 L-10 -8 Q-13 -8 -13 -5 L-13 5 Q-13 8 -10 8 L6 8 Z"
            fill="#d4af37"
            stroke="#0a0a0a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
        </div>

        {/* floating layers, each at its own depth */}
        <div
          className="absolute left-4 top-4 flex items-center gap-2.5 rounded-2xl bg-white p-2.5 pr-4 shadow-float"
          style={{ transform: "translateZ(70px)" }}
        >
          <span className="tile3d grid h-10 w-10 place-items-center rounded-full bg-gold-500 text-[#0a0a0a]">
            <FaBolt aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold">Your electrician</span>
            <span className="block text-xs text-muted">Accepted your request</span>
          </span>
        </div>

        <div
          aria-hidden="true"
          className="absolute right-6 top-24"
          style={{ transform: "translateZ(100px)" }}
        >
          <span className="tile3d grid h-14 w-14 place-items-center rounded-2xl bg-coral-500 text-2xl text-white">
            <FaMapMarkerAlt />
          </span>
        </div>

        <div
          className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-lagoon-900 p-4 text-white shadow-float"
          style={{ transform: "translateZ(120px)" }}
        >
          <div>
            <p className="text-xs text-lagoon-200">Arriving in about</p>
            <p className="font-display text-3xl font-extrabold leading-none">{eta} min</p>
          </div>
          <p className="flex items-center gap-2 text-sm text-lagoon-100">
            <span className="live-dot h-2.5 w-2.5 rounded-full bg-gold-400" aria-hidden="true" />
            Live location
          </p>
        </div>
      </div>
    </Tilt>
  );
}

const STEPS = [
  {
    title: "Pick someone nearby",
    body: "Filter by trade and see who's closest, with daily rates up front.",
  },
  {
    title: "Send a request",
    body: "Your location goes with it, so the worker knows where to come. They accept or decline.",
  },
  {
    title: "Follow them live",
    body: "After they accept, their car moves on your map with a live arrival time.",
  },
];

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
      <Navbar transparent />

      <main>
        {/* ------------------------------ hero ------------------------------ */}
        <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        />
        <span aria-hidden="true" className="ambient -right-24 -top-24 h-96 w-96 bg-gold-300/50" />
        <span
          aria-hidden="true"
          className="ambient -left-32 top-1/2 h-96 w-96 bg-aqua-300/40"
          style={{ animationDelay: "-6s" }}
        />

        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
          <div>
            <h1 className="rise text-5xl font-extrabold leading-[1.02] text-lagoon-900 sm:text-6xl lg:text-7xl">
              Book a worker. Watch them arrive.
            </h1>

            <p className="rise mt-6 max-w-xl text-lg text-muted sm:text-xl" style={{ "--d": "120ms" }}>
              Electricians, plumbers, carpenters and painters nearby. Send a request, and follow your worker on the
              map from the moment they accept.
            </p>

            <form onSubmit={search} className="rise mt-9 flex max-w-xl gap-2" role="search" style={{ "--d": "240ms" }}>
              <div className="relative flex-1">
                <FaSearch
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What do you need? Try “plumber”"
                  aria-label="What do you need?"
                  className="field h-14 pl-11 text-base shadow-lift"
                />
              </div>
              <button type="submit" className="btn btn-gold btn-lg h-14">
                Find workers
              </button>
            </form>

            <div className="rise mt-5 flex flex-wrap gap-2" style={{ "--d": "340ms" }}>
              {TRADES.slice(0, 4).map((t) => (
                <Link
                  key={t.id}
                  to={`/workers?q=${encodeURIComponent(t.id)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold hover:border-lagoon-500"
                >
                  <t.icon style={{ color: t.color }} aria-hidden="true" />
                  {t.id}
                </Link>
              ))}
            </div>

            <p className="rise mt-10 text-sm text-muted" style={{ "--d": "440ms" }}>
              Work as a tradesperson?{" "}
              <Link to="/worker-register" className="font-bold text-lagoon-700 underline">
                Join as a worker
              </Link>{" "}
              and get requests from customers near you.
            </p>
          </div>

          <div className="rise" style={{ "--d": "200ms" }}>
            <TrackingArt />
          </div>
        </section>
        </div>

        {/* soft wave from the hero into the next section */}
        <svg aria-hidden="true" className="-mt-px block h-14 w-full text-[#111111]" viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path d="M0 40 C 240 90 480 0 720 30 S 1200 80 1440 20 V80 H0 Z" fill="currentColor" />
        </svg>

        {/* --------------------------- how it works --------------------------- */}
        <section className="border-b border-line bg-white pb-20 pt-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <h2 className="max-w-2xl text-3xl font-extrabold text-lagoon-900 sm:text-4xl">
                From request to doorstep in three steps
              </h2>
            </Reveal>

            <ol className="relative mt-14 grid gap-10 md:grid-cols-3">
              <div
                aria-hidden="true"
                className="absolute left-6 right-6 top-6 hidden border-t-2 border-dashed border-lagoon-200 md:block"
              />
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 130} className="relative">
                  <span className="tile3d relative grid h-12 w-12 place-items-center rounded-full bg-gold-400 font-display text-xl font-extrabold text-[#0a0a0a] ring-8 ring-white">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 max-w-xs text-muted">{s.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ----------------------------- divisions ----------------------------- */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-wide text-gold-500">Browse by division</p>
            <h2 className="mt-2 text-3xl font-extrabold text-lagoon-900 sm:text-4xl">Every kind of work, in one place</h2>
            <p className="mt-3 max-w-2xl text-muted">Pick a division, then a service. Every worker is rated by real customers and can be ID-verified.</p>
          </Reveal>

          <div className="mt-12 space-y-12">
            {SECTORS.map((sec, si) => (
              <Reveal key={sec.id} delay={si * 80}>
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <h3 className="flex items-center gap-3 text-2xl font-extrabold">
                      <span className="tile3d grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-lg text-[#0a0a0a]"><sec.icon aria-hidden="true" /></span>
                      {sec.label}
                    </h3>
                    <p className="mt-1 max-w-xl text-sm text-muted">{sec.blurb}</p>
                  </div>
                  <Link to="/workers" className="text-sm font-bold text-lagoon-700 underline">View all</Link>
                </div>
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {tradesIn(sec.id).map((t) => (
                    <li key={t.id}>
                      <Link
                        to={`/workers?q=${encodeURIComponent(t.id)}`}
                        className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-white p-3 transition-colors hover:border-lagoon-500"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg" style={{ background: t.color, color: t.onColor }}>
                          <t.icon aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{t.id}</span>
                          <span className="block truncate text-xs text-muted">{t.blurb}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ------------------------------ reviews ------------------------------ */}
        <section className="border-y border-line bg-white py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <h2 className="text-3xl font-extrabold text-lagoon-900 sm:text-4xl">
                Read what other customers said before you book
              </h2>
              <p className="mt-4 max-w-lg text-lg text-muted">
                Every worker shows an average star rating. Tap it to read each review, see how the ratings are
                spread, and sort by newest, highest or lowest. Only customers who finished a job can leave one.
              </p>
            </Reveal>

            <Reveal delay={150}>
              <div className="surface mx-auto max-w-md p-6" aria-label="Example of a worker's rating breakdown" role="img">
                <p className="mb-4 text-xs font-bold text-muted">Example</p>
                <div className="flex items-center gap-5">
                  <div>
                    <p className="font-display text-5xl font-extrabold leading-none text-lagoon-900">4.6</p>
                    <div className="mt-2">
                      <Stars value={4.6} size={18} />
                    </div>
                  </div>
                  <ul className="flex-1 space-y-1.5" aria-hidden="true">
                    {[78, 14, 5, 2, 1].map((pct, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs">
                        <span className="w-5 font-bold">{5 - i}★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                          <span className="block h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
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
          <div className="relative grid gap-10 overflow-hidden rounded-[2rem] bg-lagoon-900 p-8 text-white shadow-float sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <span aria-hidden="true" className="ambient -right-20 -top-24 h-72 w-72 bg-gold-400/40" />
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                Are you a tradesperson? Let the jobs come to you.
              </h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/worker-register" className="btn btn-gold btn-lg">
                  Join as a worker
                </Link>
                <Link
                  to="/login?as=worker"
                  className="btn btn-lg border-[1.5px] border-lagoon-500 text-white hover:bg-lagoon-800"
                >
                  Worker log in
                </Link>
              </div>
            </div>

            <ul className="space-y-5 text-lagoon-100">
              <li>
                <b className="block font-display text-lg text-white">Set your own daily rate</b>
                Customers see it before they book, so there's no haggling over the phone.
              </li>
              <li>
                <b className="block font-display text-lg text-white">Accept only what suits you</b>
                Every request is yours to accept or decline.
              </li>
              <li>
                <b className="block font-display text-lg text-white">Share your location only when it matters</b>
                We use it for jobs you've accepted, and stop when the job ends.
              </li>
              <li>
                <b className="block font-display text-lg text-white">A flat {rupees(PLATFORM_FEE)} per completed job</b>
                Nothing to pay to join, and nothing is charged until a job is finished.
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
