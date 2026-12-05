import {
  ceilToIncrement,
  floorToIncrement,
  roundToIncrement,
} from "../../core/primitives.js";
import { resolveAppointment } from "../../core/timezone.js";
import {
  DetentionResult,
  DetentionStopInput,
  ReviewReason,
} from "./types.js";

const MINUTES_INC: Record<string, number> = {
  minute: 1,
  halfHour: 30,
  hour: 60,
};

function roundMinutes(minutes: number, rounding: string): number {
  const inc = MINUTES_INC[rounding] ?? 1;
  if (inc === 1) return minutes; // integer minutes already
  // Round UP so we never under-claim.
  return ceilToIncrement(minutes, inc);
}

function roundAmount(cents: number, rounding: string): number {
  if (rounding === "wholeDollar") return roundToIncrement(cents, 100);
  return Math.round(cents); // round to the cent
}

/**
 * Deterministic detention calculation for a single stop.
 *
 * Default clock start = later of the (facility-local) appointment time and the
 * arrival time, unless the contract specifies otherwise. Every step is recorded
 * into `ledger` so a claim can cite how a number was derived.
 *
 * This module is pure and intentionally has NO LLM dependency: exact math is
 * always deterministic given the same terms + evidence.
 */
export function computeDetention(
  input: DetentionStopInput,
  opts: { asOfMs?: number } = {},
): DetentionResult {
  const { terms, evidence } = input;
  const reviewReasons: ReviewReason[] = [];
  const ledger: string[] = [];
  const isProvisional =
    evidence.departureMs == null && opts.asOfMs != null;

  // --- resolve appointment in facility timezone ---
  const appt = resolveAppointment(input.appointment, input.facilityTz);
  const appointmentMs = appt.startMs;
  for (const p of appt.problems) {
    if (p === "appointment_start_unresolvable") reviewReasons.push("appointment_unresolvable");
    else if (p === "appointment_start_ambiguous") reviewReasons.push("appointment_ambiguous");
    // end-of-window problems are informational here; the window end does not
    // drive the clock unless a contract rule says otherwise.
  }

  // --- arrival evidence ---
  const arrivalMs = evidence.arrivalMs;
  if (arrivalMs == null) reviewReasons.push("arrival_missing");
  if (evidence.arrivalEvidence?.confidence === "low") {
    reviewReasons.push("evidence_low_confidence");
  }

  // --- departure / close ---
  const closeMs = evidence.departureMs ?? opts.asOfMs ?? null;
  // A missing departure means the stop is still open (provisional) or we never
  // saw it close; either way a final claim must not be drafted without review.
  if (evidence.departureMs == null) {
    reviewReasons.push("departure_missing");
  }
  if (evidence.departureEvidence?.confidence === "low") {
    reviewReasons.push("evidence_low_confidence");
  }

  // --- free time ---
  const freeMinutes = terms.freeTimeMinutes;
  if (freeMinutes == null) reviewReasons.push("free_time_missing");

  const rate = terms.ratePerHourCents;

  // --- clock start ---
  let clockStartMs: number | null = null;
  switch (terms.clockStartRule) {
    case "arrival":
      clockStartMs = arrivalMs;
      break;
    case "appointment":
      clockStartMs = appointmentMs;
      break;
    default: {
      const starts = [arrivalMs, appointmentMs].filter((v): v is number => v != null);
      clockStartMs = starts.length ? Math.max(...starts) : null;
    }
  }

  if (clockStartMs == null) {
    reviewReasons.push("clock_start_ambiguous");
  }

  // --- billable window ---
  let billableFromMs: number | null = null;
  let rawMinutes = 0;
  let billableMinutes = 0;
  let grossAmountCents: number | null = null;
  let cappedAmountCents: number | null = null;
  let appliedCaps: DetentionResult["appliedCaps"] = "none";

  if (
    clockStartMs != null &&
    freeMinutes != null &&
    closeMs != null
  ) {
    billableFromMs = clockStartMs + freeMinutes * 60_000;
    if (closeMs > billableFromMs) {
      rawMinutes = Math.floor((closeMs - billableFromMs) / 60_000);
      billableMinutes = roundMinutes(rawMinutes, terms.minutesRounding);
      if (terms.minimumBillableMinutes && billableMinutes < terms.minimumBillableMinutes) {
        billableMinutes = terms.minimumBillableMinutes;
      }

      if (rate != null) {
        grossAmountCents = Math.round((billableMinutes * rate) / 60);
        let amount = roundAmount(grossAmountCents, terms.amountRounding);
        // caps
        if (terms.capPerStopCents != null && amount > terms.capPerStopCents) {
          amount = terms.capPerStopCents;
          appliedCaps = "perStop";
        }
        // per-day cap is applied by the daily aggregator, not here.
        cappedAmountCents = amount;
      } else {
        reviewReasons.push("rate_missing");
      }
    }
  }

  // Build a human-readable ledger for evidence/PDF rendering.
  if (arrivalMs != null) ledger.push(`Arrival: ${new Date(arrivalMs).toISOString()}`);
  if (appointmentMs != null) ledger.push(`Appointment: ${new Date(appointmentMs).toISOString()}`);
  if (clockStartMs != null) ledger.push(`Clock start: ${new Date(clockStartMs).toISOString()}`);
  if (billableFromMs != null) ledger.push(`Free time ends: ${new Date(billableFromMs).toISOString()}`);
  if (closeMs != null) ledger.push(`Departure (close): ${new Date(closeMs).toISOString()}`);
  if (billableMinutes > 0) {
    ledger.push(`${billableMinutes} billable minutes`);
    ledger.push(`Gross: ${grossAmountCents != null ? `${grossAmountCents / 100}` : "n/a"}`);
  }
  if (!rate) ledger.push(`Rate: unresolved`);
  if (isProvisional) ledger.push(`Provisional: stop still open (as of ${new Date(opts.asOfMs as number).toISOString()})`);

  const status =
    reviewReasons.length > 0
      ? "needs_review"
      : billableMinutes > 0
        ? "ok"
        : "no_detention";

  return {
    status,
    reviewReasons,
    clockStartMs,
    billableFromMs,
    departureMs: evidence.departureMs,
    rawMinutes,
    billableMinutes,
    grossAmountCents,
    cappedAmountCents,
    appliedCaps,
    isProvisional,
    ledger,
  };
}

/**
 * Apply a per-day cap across multiple stops at one facility on one (facility
 * local) calendar day. Returns the total payable capped by capPerDayCents.
 * Each stop's individual reasonableness is assumed already computed.
 */
export function applyDailyCap(
  stopAmountsCents: number[],
  capPerDayCents: number | null,
): number {
  const total = stopAmountsCents.reduce((a, b) => a + b, 0);
  if (capPerDayCents == null) return total;
  return Math.min(total, capPerDayCents);
}

/** Whether a stop has enough evidence to form a final (non-provisional) claim. */
export function isClaimable(result: DetentionResult): boolean {
  return !result.isProvisional && result.status !== "needs_review" && result.billableMinutes > 0;
}