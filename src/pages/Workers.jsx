import { Navigate, useSearchParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import WorkerExplorer from "../components/WorkerExplorer";
import { useAuth } from "../context/AuthContext";
import { useWorkers } from "../hooks/useWorkers";
import { useCurrentPosition } from "../hooks/useCurrentPosition";
import { useBookWorker } from "../hooks/useBookWorker";

/** Public browse page. Logged-in customers get the full dashboard instead. */
function Workers() {
  const [params] = useSearchParams();
  const { role, loading: authLoading } = useAuth();
  const { workers, loading } = useWorkers();
  const location = useCurrentPosition();
  const { book, busyId } = useBookWorker({
    customerLocation: location.position,
    hasActiveBooking: false,
  });

  if (!authLoading && role === "customer") {
    const q = params.get("q");
    return <Navigate to={`/customer-dashboard${q ? `?q=${encodeURIComponent(q)}` : ""}`} replace />;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <WorkerExplorer
        workers={workers}
        loading={loading}
        customerLocation={location.position}
        location={location}
        onBook={book}
        busyId={busyId}
        initialQuery={params.get("q") || ""}
      />
    </div>
  );
}

export default Workers;
