import { useEffect, useState } from "react";
import { FaChevronUp } from "react-icons/fa";

/** Floating 3D gold orb that scrolls back to the top once you've scrolled down. */
export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="btn-orb pop fixed bottom-24 right-5 z-40 sm:bottom-6 sm:left-5 sm:right-auto"
    >
      <FaChevronUp aria-hidden="true" />
    </button>
  );
}
