import { useEffect, useRef, useState } from "react";
import { FaChevronUp } from "react-icons/fa";

/** Thin gold reading-progress bar at the top, plus a back-to-top button on long pages. */
export default function ScrollProgress() {
  const bar = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      setShowTop(window.scrollY > 700);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        ref={bar}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-gold-400"
        style={{ transform: "scaleX(0)" }}
      />

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        className={`btn btn-sm btn-soft fixed bottom-5 left-5 z-40 h-11 w-11 rounded-full p-0 shadow-lift transition-all duration-300 ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <FaChevronUp aria-hidden="true" />
      </button>
    </>
  );
}
