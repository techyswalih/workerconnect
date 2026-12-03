import { FaPhoneAlt } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

/**
 * Opens the phone app to call the other person. The number is not printed on the page
 * (it only appears in your phone's dialer). Free plan: calls are not recorded.
 */
export default function CallButton({ booking, className = "btn btn-sm btn-outline" }) {
  const { user } = useAuth();
  if (!booking || !["accepted", "started"].includes(booking.status)) return null;
  const iAmCustomer = booking.customerId === user?.uid;
  const number = iAmCustomer ? booking.workerPhone : booking.customerPhone;
  const who = iAmCustomer ? "worker" : "customer";
  if (!number) return <span className="text-xs text-muted">No phone number on file. Use chat.</span>;
  return (
    <a href={`tel:${number}`} className={className}>
      <FaPhoneAlt aria-hidden="true" /> Call {who}
    </a>
  );
}
