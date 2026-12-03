import { Component } from "react";

/**
 * Stops one crashing component from blanking the whole page.
 * `fallback` may be a node or a function (error) => node.
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("A part of the page crashed:", error, info?.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const { fallback } = this.props;
    if (fallback) return typeof fallback === "function" ? fallback(error) : fallback;

    return (
      <div className="grid min-h-[60vh] place-items-center p-6">
        <div className="surface max-w-md space-y-3 p-6 text-center">
          <h1 className="text-2xl font-extrabold text-lagoon-900">Something went wrong</h1>
          <p className="text-sm text-muted">The page hit a problem. Your account and bookings are safe.</p>
          <code className="block break-words rounded-lg bg-[#f7e4e8] p-2 text-xs text-bad">
            {String(error?.message || error)}
          </code>
          <div className="flex justify-center gap-2">
            <button onClick={() => window.location.reload()} className="btn btn-primary btn-sm">
              Reload page
            </button>
            <a href="/" className="btn btn-outline btn-sm">
              Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
