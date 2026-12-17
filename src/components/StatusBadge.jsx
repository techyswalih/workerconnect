const STYLES = {
  pending: { label: "Waiting", cls: "bg-[#f6e8c4] text-[#8a6416]" },
  accepted: { label: "Accepted", cls: "bg-[#dcf2e8] text-[#17825c]" },
  started: { label: "In progress", cls: "bg-[#dfe5f8] text-[#2f4aa8]" },
  rejected: { label: "Declined", cls: "bg-[#f7e4e8] text-bad" },
  completed: { label: "Completed", cls: "bg-lagoon-100 text-lagoon-800" },
  cancelled: { label: "Cancelled", cls: "bg-[#0E0E11] text-muted" },
};

export default function StatusBadge({ status }) {
  const s = STYLES[status] || STYLES.pending;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${s.cls}`}>
      {s.label}
    </span>
  );
}
