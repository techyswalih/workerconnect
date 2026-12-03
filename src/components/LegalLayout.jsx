import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

/** Plain readable page for policies. */
export default function LegalLayout({ title, updated, children, backTo, backLabel = "Back" }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-extrabold text-lagoon-900">{title}</h1>{backTo && <Link to={backTo} className="btn btn-soft btn-sm">← {backLabel}</Link>}</div>
        {updated && <p className="mt-2 text-sm text-muted">Last updated {updated}</p>}
        <div className="mt-8 space-y-4 leading-relaxed text-ink [&_a]:font-bold [&_a]:text-lagoon-700 [&_a]:underline [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-lagoon-900 [&_li]:text-muted [&_p]:text-muted [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
