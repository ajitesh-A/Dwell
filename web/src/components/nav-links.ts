/** Shared by the client Nav (active state) and its static fallback. */
export const NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/approvals", label: "Approvals" },
  { href: "/documents", label: "Rate cons" },
  { href: "/brokers", label: "Brokers" },
  { href: "/facilities", label: "Facilities" },
  { href: "/settings", label: "Settings" },
] as const;
