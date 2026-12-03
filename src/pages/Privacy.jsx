import { Link, useLocation } from "react-router-dom";
import LegalLayout from "../components/LegalLayout";
import { MENTOR_EMAIL } from "../utils/supportKnowledge";

export default function Privacy() {
  const { search } = useLocation();
  const returnTo = new URLSearchParams(search).get("returnTo") || "/signup";
  const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/signup";
  return (
    <LegalLayout title="Privacy policy" updated="1 December 2026" backTo={safeReturn} backLabel="Back to account creation">
      <p>
        WorkerConnect connects customers with nearby workers such as electricians, plumbers, carpenters and painters.
        This page explains what information the app collects, who can see it, and how to ask us to remove it.
      </p>

      <h2>What we collect, and why</h2>
      <ul>
        <li>
          <b className="text-ink">Account details.</b> Your name, email address and phone number, and whether you are a
          customer or a worker. If you sign in with Google, Google gives us your name and email. We email you a link to
          confirm your address.
        </li>
        <li>
          <b className="text-ink">Worker profile.</b> Trade, years of experience, daily rate, a short description, and the
          map position and address you set as your work location. This is shown to customers while you are online.
        </li>
        <li>
          <b className="text-ink">Worker ID documents.</b> Workers upload a photo of a government photo ID (a national ID
          card, driving licence or passport; in India also a voter ID, PAN card or masked Aadhaar) and a selfie. Only the WorkerConnect owner can see these photos.
          They are used only to check a worker's identity, and are never shown to customers. Customers only see an "ID
          verified" badge once the owner has approved the worker.
        </li>
        <li>
          <b className="text-ink">Your location as a customer.</b> When you send a request, your current location is
          saved with it so the worker can find you.
        </li>
        <li>
          <b className="text-ink">A worker's live location.</b> While a worker has an accepted job, their phone's location
          is saved on that job (only the latest position) and shown to that customer. Sharing stops when the job ends.
        </li>
        <li>
          <b className="text-ink">Job photos.</b> Workers add 1 to 4 photos of finished work when they complete a job.
        </li>
        <li>
          <b className="text-ink">Reviews.</b> A star rating and optional comment, shown publicly with your first name.
        </li>
        <li>
          <b className="text-ink">Platform fee records.</b> For workers: the fee for each completed job and the payment
          transaction ID you enter.
        </li>
        <li>
          <b className="text-ink">Messages to us.</b> Anything you send to {MENTOR_EMAIL}.
        </li>
      </ul>

      <h2>Who can see it</h2>
      <ul>
        <li>Everyone: a worker's public profile and rating while they are online, and review comments with first names.</li>
        <li>The worker you book: your name, phone number and the location you sent with the request.</li>
        <li>The customer you work for: your live location during an accepted job.</li>
        <li>The WorkerConnect team: bookings, profiles, job photos, worker ID documents and fee records, to run the service and help with problems.</li>
      </ul>

      <h2>Phone calls</h2>
      <p>
        Once a worker accepts your booking, the Call button opens your phone app to call the other person. Their number
        is not shown on the website, and calls are made by your phone, so WorkerConnect does not record them.
      </p>

      <h2>Your location</h2>
      <p>
        Your device asks for permission before the app reads your location. You can turn it off in your browser or phone
        settings. Workers' live location is shared only for jobs they have accepted, and workers can switch themselves
        offline at any time.
      </p>

      <h2>Services we use</h2>
      <p>
        WorkerConnect runs on Google Firebase (sign-in, database and hosting) and uses Google Maps to show maps and
        routes and Google Fonts for text. These are provided by Google and have their own privacy policies.
      </p>
      <p>We do not sell your personal information.</p>

      <h2>Keeping and deleting your data</h2>
      <p>
        We keep your information while your account is active. To have your account and data removed, see{" "}
        <a href="/delete-account">how to delete your account</a>.
      </p>

      <h2>Age</h2>
      <p>WorkerConnect is meant for people aged 18 and over.</p>

      <p>Read the <Link to={`/terms?returnTo=${encodeURIComponent(safeReturn)}`}>Terms and Conditions</Link>.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we will update this page and the date at the top.</p>

      <h2>Contact</h2>
      <p>
        Questions about your data: <a href={`mailto:${MENTOR_EMAIL}`}>{MENTOR_EMAIL}</a>
      </p>
    </LegalLayout>
  );
}
