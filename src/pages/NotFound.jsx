import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function NotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto grid max-w-xl place-items-center px-6 py-24 text-center">
        <div>
          <p className="font-display text-8xl font-extrabold text-lagoon-200">404</p>
          <h1 className="mt-2 text-3xl font-extrabold text-lagoon-900">This road doesn't go anywhere</h1>
          <p className="mt-3 text-muted">The page you're looking for doesn't exist or has moved.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link to="/workers" className="btn btn-outline">
              Find workers
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default NotFound;
