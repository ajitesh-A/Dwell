/**
 * Display formatters. All date rendering is pinned to UTC so server and client
 * markup match exactly (no hydration drift) — the UI shows "UTC" where it matters.
 */

export function formatCents(cents: number): string {
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  const grouped = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${cents < 0 ? "-" : ""}$${grouped}.${rem.toString().padStart(2, "0")}`;
}

export function formatCentsShort(cents: number): string {
  const dollars = Math.round(Math.abs(cents) / 100);
  const sign = cents < 0 ? "-" : "";
  return `${sign}$${dollars.toLocaleString("en-US")}`;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const dtf = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDateTime(iso: string): string {
  return dtf.format(new Date(iso));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function formatPercent(fraction: number): string {
  return `${(fraction * 100).toFixed(0)}%`;
}

/** Human phrase for a clock-start rule value coming from extraction. */
export function clockStartLabel(rule: string | null): string {
  switch (rule) {
    case "laterOfAppointmentAndArrival":
      return "Later of appointment / arrival";
    case "arrival":
      return "At arrival";
    case "appointment":
      return "At appointment";
    case "departureFromLineup":
      return "At lineup departure";
    default:
      return "—";
  }
}
