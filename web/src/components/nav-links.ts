/** Shared by the client Nav (active state) and its static fallback. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/approvals", label: "Approvals" },
  { href: "/documents", label: "Rate cons" },
  { href: "/brokers", label: "Brokers" },
  { href: "/facilities", label: "Facilities" },
  { href: "/drivers", label: "Drivers" },
  { href: "/admin", label: "Admin" },
  { href: "/settings", label: "Settings" },
] as const;
