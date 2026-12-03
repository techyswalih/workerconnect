/** Where a person lands right after logging in. */
export function homeFor(profile, from) {
  if (profile?.isAdmin) return "/admin";
  if (profile?.role === "worker") return "/worker-dashboard";
  const safe = from && from !== "/worker-dashboard" && from !== "/admin";
  return safe ? from : "/customer-dashboard";
}
