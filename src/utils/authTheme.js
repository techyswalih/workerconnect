/** Customers get the cyan "client" look, workers get the violet "operator" look. */
export const AUTH_THEMES = {
  customer: {
    chip: "AUTH GATEWAY • CLIENT",
    badge: "CUSTOMER PORTAL ACCESS",
    ring: "border-neon-cyan/45",
    check: "text-neon-cyan",
    soft: "text-on-surface-variant",
    btn: "btn-primary",
    tab: "bg-electric-blue text-white shadow-md",
    title: "text-on-surface",
    link: "text-neon-cyan",
    glow: "#00F0FF",
    glow2: "#2563EB",
  },
  worker: {
    chip: "AUTH GATEWAY • OPERATOR",
    badge: "WORKER PORTAL ACCESS",
    ring: "border-violet-glow/50",
    check: "text-violet-glow",
    soft: "text-on-surface-variant",
    btn: "btn-plum",
    tab: "bg-violet-accent text-white shadow-md",
    title: "text-on-surface",
    link: "text-violet-glow",
    glow: "#A78BFA",
    glow2: "#7C3AED",
  },
};
