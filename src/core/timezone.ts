/**
 * Timezone helpers for resolving facility-local appointment wall-clock times
 * into absolute UTC instants.
 *
 * Facilities store their appointment start time as a local wall-clock value in
 * their own IANA timezone (the facility may be in a different zone than the
 * ELD/vehicle data). DST and historical zone offsets are handled by Luxon so we
 * never hand-roll offset arithmetic.
 *
 * Luxon silently *shifts* a non-existent wall-clock time (the spring-forward
 * gap) and silently *picks an offset* for an ambiguous one (the fall-back
 * overlap). Both are financial facts that matter for a claim, so we detect them
 * ourselves via round-tripping and flag them — we never guess.
 *
 * All engine computation then happens on absolute instants (EpochMs), where DST
 * cannot corrupt elapsed-time math.
 */

import { DateTime } from "luxon";
import { EpochMs } from "./primitives.js";

export type IanaTz = string;

export interface ResolvedLocalTime {
  /** Absolute UTC instant of the wall-clock time, or null if it cannot be resolved. */
  ms: EpochMs | null;
  /** True when the wall time is ambiguous (occurs twice during fall-back). */
  ambiguous: boolean;
}

/** A wall-clock appointment window for a facility, expressed in the facility's local time. */
export interface AppointmentWindow {
  /** RFC 3339-ish local date-time in the facility zone, no offset, e.g. "2026-12-05T08:00:00". */
  startLocal: string;
  /** Optional end of window. */
  endLocal?: string;
}

export interface ResolvedAppointment {
  startMs: EpochMs | null;
  endMs: EpochMs | null;
  /** Non-empty when any part of the appointment could not be resolved / is ambiguous. */
  problems: string[];
}

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

/** Format an instant back into wall-clock fields inside `tz`. */
function wallFieldsAt(epochMs: number, tz: string) {
  const dt = DateTime.fromMillis(epochMs, { zone: tz });
  return {
    year: dt.year,
    month: dt.month,
    day: dt.day,
    hour: dt.hour,
    minute: dt.minute,
    second: dt.second,
  };
}

function wallKey(f: ReturnType<typeof wallFieldsAt>): string {
  return `${f.year}-${pad(f.month)}-${pad(f.day)}T${pad(f.hour)}:${pad(f.minute)}:${pad(f.second)}`;
}

/**
 * Resolve a wall-clock local time (no offset) in `tz` to an absolute epoch ms,
 * detecting non-existent (DST gap) and ambiguous (DST overlap) times.
 */
export function resolveLocalTime(localDateTime: string, tz: string): ResolvedLocalTime {
  const dt = DateTime.fromISO(localDateTime, { zone: tz });
  if (!dt.isValid) {
    // Invalid tz string or unparseable input.
    return { ms: null, ambiguous: false };
  }

  const epochMs = dt.toMillis();
  const rt = wallFieldsAt(epochMs, tz);
  if (wallKey(rt) !== canonical(localDateTime)) {
    // Round-trip mismatch => the wall time did not exist (spring-forward gap)
    // and Luxon shifted it. We will not guess.
    return { ms: null, ambiguous: false };
  }

  // Detect ambiguity: compare the zone offset shortly before vs at the instant.
  const o1 = DateTime.fromMillis(epochMs, { zone: tz }).offset; // minutes
  const o0 = DateTime.fromMillis(epochMs - 3 * 3600_000, { zone: tz }).offset;
  if (o0 !== o1) {
    // An offset transition occurred near this time. If the alternate mapping
    // (shifted by the offset delta) also round-trips to the same wall time, the
    // wall time is ambiguous.
    const deltaMs = (o1 - o0) * 60_000;
    const altMs = epochMs + deltaMs;
    if (wallKey(wallFieldsAt(altMs, tz)) === canonicalWallKeyFrom(dt)) {
      return { ms: epochMs, ambiguous: true };
    }
  }
  return { ms: epochMs, ambiguous: false };
}

function canonical(localDateTime: string): string {
  const dt = DateTime.fromISO(localDateTime, { zone: "UTC" });
  return canonicalWallKeyFrom(dt);
}

function canonicalWallKeyFrom(dt: DateTime): string {
  return wallKey({
    year: dt.year,
    month: dt.month,
    day: dt.day,
    hour: dt.hour,
    minute: dt.minute,
    second: dt.second,
  });
}

/** Alias kept for the engine. */
export function toEpochMsInZone(localDateTime: string, tz: IanaTz): EpochMs | null {
  return resolveLocalTime(localDateTime, tz).ms;
}

export function resolveAppointment(
  appointment: AppointmentWindow | null | undefined,
  tz: IanaTz,
): ResolvedAppointment {
  if (!appointment) return { startMs: null, endMs: null, problems: [] };
  const problems: string[] = [];
  const start = resolveLocalTime(appointment.startLocal, tz);
  if (start.ms == null) problems.push("appointment_start_unresolvable");
  else if (start.ambiguous) problems.push("appointment_start_ambiguous");

  let endMs: EpochMs | null = null;
  if (appointment.endLocal) {
    const end = resolveLocalTime(appointment.endLocal, tz);
    endMs = end.ms;
    if (end.ms == null) problems.push("appointment_end_unresolvable");
    else if (end.ambiguous) problems.push("appointment_end_ambiguous");
  }
  return { startMs: start.ms, endMs, problems };
}

export const SUPPORTED_TZS: readonly IanaTz[] = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "America/Honolulu",
  "UTC",
];

export function isValidTz(tz: string): boolean {
  const dt = DateTime.fromISO("2026-01-01T00:00:00", { zone: tz });
  return dt.isValid;
}