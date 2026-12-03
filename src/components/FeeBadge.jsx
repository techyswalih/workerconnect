const STYLES = {
  due: { label: "Due", cls: "bg-[#f6e8c4] text-[#8a6416]" },
  reported: { label: "Waiting for confirmation", cls: "bg-[#dfe5f8] text-[#2f4aa8]" },
  received: { label: "Paid", cls: "bg-[#dcf2e8] text-[#17825c]" },
};

export default function FeeBadge({ status }) {
  const s = STYLES[status] || STYLES.due;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${s.cls}`}>{s.label}</span>
  );
}
