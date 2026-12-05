/**
 * Display formatters. All date rendering is pinned to UTC so server and client
 * markup match exactly (no hydration drift) — the UI shows "UTC" where it matters.
 *
 * Formatter instances are module-level (created once, reused), per
 * `server-hoist-static-io`.
 */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

const dateTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const dateOnly = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}

export function formatCentsShort(cents: number): string {
  return usdWhole.format(cents / 100);
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

export function formatDate(iso: string): string {
  return dateOnly.format(new Date(iso));
}

export function formatPercent(fraction: number): string {
  return percent.format(fraction);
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
