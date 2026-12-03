import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** New page fades and slides in, and every page change starts at the top. */
export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
