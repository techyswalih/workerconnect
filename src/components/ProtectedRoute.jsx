import { Navigate, useLocation } from "react-router-dom";

import { FullPageLoader } from "./Loader";
import { useAuth } from "../context/AuthContext";

/**
 * Waits for Firebase to restore the session, then checks login + role.
 * `role` is optional: "customer" | "worker" | "admin".
 */
function ProtectedRoute({ children, role }) {
  const { user, role: userRole, loading, emailVerified } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader label="Checking your session…" />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Only people who confirmed their email may use the app.
  if (!emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  if (role && userRole !== role) {
    const home =
      userRole === "admin"
        ? "/admin"
        : userRole === "worker"
          ? "/worker-dashboard"
          : "/customer-dashboard";
    return <Navigate to={home} replace />;
  }

  return children;
}

export default ProtectedRoute;
