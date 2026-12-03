import { Link, useLocation } from "react-router-dom";
import LegalLayout from "../components/LegalLayout";

export default function Terms() {
  const { search } = useLocation();
  const returnTo = new URLSearchParams(search).get("returnTo") || "/signup";
  const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/signup";

  return (
    <LegalLayout title="Terms and conditions" updated="1 December 2026" backTo={safeReturn} backLabel="Back to account creation">
      <p>These draft terms explain the basic rules for using WorkerConnect. They should be reviewed by a qualified Indian lawyer before the service is launched publicly.</p>
      <h2>1. The platform</h2>
      <p>WorkerConnect helps customers discover and contact independent service providers. Unless a separate written agreement says otherwise, WorkerConnect is a technology platform and is not the employer of a worker or the provider of the physical service.</p>
      <h2>2. Independent workers and service quality</h2>
      <p>Workers are responsible for the services they agree to provide, their qualifications, conduct, tools, legal permissions and compliance with applicable laws. Customers should check the worker's profile, discuss the work scope and agree on the price before work begins.</p>
      <h2>3. Damage, injury and property</h2>
      <p>Customers and workers should take reasonable care to protect people and property and should promptly communicate any incident. A worker may be responsible for loss or damage caused by their own negligence, misconduct or breach of law. Nothing in these terms removes rights or liabilities that cannot legally be excluded, or limits responsibility where prohibited by law.</p>
      <h2>4. Prices and payment disagreements</h2>
      <p>The customer and worker must clearly agree the scope, estimated hours, final amount, materials and any extra charges before work starts. WorkerConnect may display booking and payment records, but a displayed record is not proof that a payment provider has settled funds. Users should keep receipts and raise disputes through the available support process. Nothing here removes statutory consumer rights.</p>
      <h2>5. Bookings, cancellations and completion</h2>
      <p>Users must provide accurate booking details, use the agreed start and completion verification process honestly, and not falsely mark work as started, completed or paid. Cancellation terms shown at the time of booking apply, subject to applicable law.</p>
      <h2>6. Prohibited conduct</h2>
      <p>Users must not misuse personal information, harass or threaten others, submit false identity documents, manipulate reviews, bypass payment records, or use the platform for unlawful activity.</p>
      <h2>7. Platform availability and liability</h2>
      <p>We aim to keep WorkerConnect available and secure, but cannot promise uninterrupted service. To the extent permitted by applicable law, WorkerConnect is not responsible for the independent acts or omissions of customers or workers, or for indirect losses arising from their service arrangements. This does not exclude liability that applicable law does not allow us to exclude.</p>
      <h2>8. Account suspension and contact</h2>
      <p>We may restrict accounts where we reasonably believe these terms or applicable law have been breached. For help, use the in-app support option or the contact details published on WorkerConnect.</p>
      <h2>9. Changes</h2>
      <p>We may update these terms and will show the revised date. Where required, we will request renewed consent before applying material changes.</p>
      <p>Read the <Link to={`/privacy?returnTo=${encodeURIComponent(safeReturn)}`}>Privacy Policy</Link> to understand how personal information is handled.</p>
    </LegalLayout>
  );
}
