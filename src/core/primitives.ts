/**
 * Dwell shared domain primitives.
 *
 * Money is always an integer number of cents to avoid floating-point error in
 * financial calculations. Durations are integer minutes. Instants are integer
 * UNIX epoch milliseconds (UTC).
 */

/** Integer amount of U.S. cents. */
export type Cents = number;

/** Integer number of minutes. */
export type Minutes = number;

/** Integer milliseconds since the UNIX epoch (UTC). */
export type EpochMs = number;

/** A non-negative integer dollar multiplier used only for human display. */
export type WholeDollars = number;

export function toCents(dollars: number): Cents {
  return Math.round(dollars * 100);
}

export function toDollars(cents: Cents): number {
  return cents / 100;
}

export function centsToWholeDollars(cents: Cents): WholeDollars {
  return Math.round(cents / 100);
}

/** Format cents as a USD string, e.g. 123456 -> "$1,234.56". */
export function formatCents(cents: Cents): string {
  const abs = Math.abs(cents);
  const sign = cents < 0 ? "-" : "";
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  const grouped = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}$${grouped}.${rem.toString().padStart(2, "0")}`;
}

/** Minutes -> "2h 15m" or "45m". */
export function formatMinutes(minutes: Minutes): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** Round minutes up to the next increment (e.g. to the next full hour). */
export function ceilToIncrement(minutes: Minutes, increment: Minutes): Minutes {
  if (increment <= 0) return minutes;
  return Math.ceil(minutes / increment) * increment;
}

/** Round minutes down to the previous increment. */
export function floorToIncrement(minutes: Minutes, increment: Minutes): Minutes {
  if (increment <= 0) return minutes;
  return Math.floor(minutes / increment) * increment;
}

/** Round minutes to the nearest increment (ties away from zero). */
export function roundToIncrement(minutes: Minutes, increment: Minutes): Minutes {
  if (increment <= 0) return minutes;
  return Math.round(minutes / increment) * increment;
}