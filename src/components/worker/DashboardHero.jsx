import { FaCertificate, FaMapMarkerAlt, FaStar } from "react-icons/fa";

import Avatar from "../Avatar";
import Stars from "../StarRating";

function Stat({ value, label, accent }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 text-center ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
      <p className={`font-display text-3xl font-extrabold leading-none sm:text-4xl ${accent ? "text-saffron-300" : "text-white"}`}>
        {value}
      </p>
      <p className="mt-1.5 text-xs font-semibold text-white/70 sm:text-sm">{label}</p>
    </div>
  );
}

/** Top of the worker dashboard: who you are, online switch, and the numbers that matter. */
export default function DashboardHero({ name, worker, presence, blocked, stat, counts }) {
  const { online, saving, loading, hasProfile, error, setOnline } = presence;

  return (
    <header className="relative overflow-hidden rounded-3xl bg-plum-800 p-5 text-white shadow-float sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

      <div className="relative flex flex-wrap items-center gap-4">
        <div className="rounded-full ring-4 ring-white/20">
          <Avatar name={name} photo={worker?.photo} profession={worker?.profession} size={64} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white/70">Welcome back</p>
          <h1 className="truncate text-2xl font-extrabold sm:text-3xl">{name || "Your dashboard"}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
            {worker?.profession && <span className="font-bold text-saffron-300">{worker.profession}</span>}
            {worker?.experience ? <span>{worker.experience} yrs experience</span> : null}
            {worker?.qualification && (
              <span className="inline-flex items-center gap-1.5">
                <FaCertificate aria-hidden="true" /> {worker.qualification}
              </span>
            )}
            {worker?.location && (
              <span className="inline-flex max-w-[16rem] items-center gap-1.5 truncate">
                <FaMapMarkerAlt aria-hidden="true" /> <span className="truncate">{worker.location}</span>
              </span>
            )}
          </p>
        </div>

        {!loading && hasProfile && (
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
            <div className="text-right">
              <p className="flex items-center justify-end gap-2 text-sm font-bold">
                <span className={`h-2.5 w-2.5 rounded-full ${online ? "live-dot bg-white" : "bg-white/35"}`} aria-hidden="true" />
                {online ? "Online" : "Offline"}
              </p>
              <p className="text-xs text-white/70">{online ? "Visible on the map" : "Hidden from customers"}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={online}
              aria-label="Online"
              onClick={() => setOnline(!online)}
              disabled={saving || (!online && blocked)}
              className={`relative h-9 w-16 shrink-0 rounded-full shadow-[inset_0_2px_4px_rgb(0_0_0/0.25)] transition-colors duration-300 disabled:opacity-60 ${
                online ? "bg-white" : "bg-white/25"
              }`}
            >
              <span
                className={`absolute left-1 top-1 h-7 w-7 rounded-full shadow-lift transition-transform duration-300 ${
                  online ? "translate-x-7 bg-ink" : "bg-white"
                }`}
              />
            </button>
          </div>
        )}
      </div>

      {!online && blocked && (
        <p role="alert" className="relative mt-4 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          Pay your platform fees to go online again.
        </p>
      )}
      {error && (
        <p role="alert" className="relative mt-4 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">
          {error}
        </p>
      )}

      <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat value={counts.pending} label="New requests" accent={counts.pending > 0} />
        <Stat value={counts.active} label="Active jobs" />
        <Stat value={counts.completed} label="Jobs completed" />
        <div className="rounded-2xl bg-white/10 p-3 text-center ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
          {stat ? (
            <>
              <p className="flex items-center justify-center gap-1.5 font-display text-3xl font-extrabold leading-none sm:text-4xl">
                {stat.avg.toFixed(1)} <FaStar className="text-2xl text-saffron-300" aria-hidden="true" />
              </p>
              <div className="mt-1.5 flex justify-center">
                <Stars value={stat.avg} size={13} />
              </div>
            </>
          ) : (
            <>
              <p className="font-display text-3xl font-extrabold leading-none text-white/40 sm:text-4xl">–</p>
              <p className="mt-1.5 text-xs font-semibold text-white/70 sm:text-sm">No reviews yet</p>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
