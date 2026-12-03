import LegalLayout from "../components/LegalLayout";
import { MENTOR_EMAIL } from "../utils/supportKnowledge";

export default function DeleteAccount() {
  const subject = encodeURIComponent("Delete my WorkerConnect account");
  const body = encodeURIComponent(
    "Please delete my WorkerConnect account.\n\nAccount email: \nAccount type (customer or worker): \n"
  );

  return (
    <LegalLayout title="Delete your account" updated="25 October 2026">
      <p>You can ask us to delete your WorkerConnect account and the personal data linked to it at any time.</p>

      <h2>How to ask</h2>
      <ol className="list-decimal space-y-2 pl-5 text-muted">
        <li>
          Email <a href={`mailto:${MENTOR_EMAIL}?subject=${subject}&body=${body}`}>{MENTOR_EMAIL}</a> from the email
          address you signed up with, with the subject "Delete my WorkerConnect account".
        </li>
        <li>Say whether you are a customer or a worker.</li>
        <li>We will reply to confirm, then delete the account.</li>
      </ol>

      <a
        href={`mailto:${MENTOR_EMAIL}?subject=${subject}&body=${body}`}
        className="btn btn-primary inline-flex !text-white no-underline"
      >
        Email a deletion request
      </a>

      <h2>What is deleted</h2>
      <ul>
        <li>Your login, profile, name, email address and phone number.</li>
        <li>For workers: your public profile and your location on the map.</li>
      </ul>

      <h2>What may be kept</h2>
      <p>
        Records of past jobs, reviews and platform fees may be kept where they are needed for accounting or to settle a
        dispute. Tell us in your email if you also want past reviews removed, and we will say what we can do.
      </p>
    </LegalLayout>
  );
}
