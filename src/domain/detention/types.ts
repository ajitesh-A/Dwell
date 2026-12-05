import { Cents, EpochMs, Minutes } from "../../core/primitives.js";
import { AppointmentWindow, IanaTz } from "../../core/timezone.js";

/** How the detention clock starts counting. Default is laterOfAppointmentAndArrival. */
export type ClockStartRule =
  | "laterOfAppointmentAndArrival"
  | "arrival"
  | "appointment"
  | "departureFromLineup";

/** Rounding applied to billable minutes. */
export type MinutesRounding = "minute" | "halfHour" | "hour";

/** Rounding applied to the final amount. */
export type AmountRounding = "cent" | "wholeDollar";

export type CapType = "none" | "perStop" | "perDay" | "both";

/**
 * Contractual detention terms extracted from a rate confirmation. All monetary
 * fields are integer cents. A value of `null` means "not found in the contract"
 * (unknown), which must route to human review — NOT silently defaulted.
 */
export interface DetentionTerms {
  /** Free time before clock starts (e.g. 120 minutes). null = unknown -> review. */
  freeTimeMinutes: Minutes | null;
  /** Contract rate per hour, in cents. Required unless the field is unresolved. */
  ratePerHourCents: Cents | null;
  /** Optional per-stop cap. */
  capPerStopCents: Cents | null;
  /** Optional per-day cap (across all stops at a facility on one day). */
  capPerDayCents: Cents | null;
  clockStartRule: ClockStartRule;
  /**
   * Minimum billable increment. Many contracts bill in whole hours ("the first
   * hour or fraction", "billed in 15-minute increments"). null = no minimum.
   */
  minimumBillableMinutes: Minutes | null;
  minutesRounding: MinutesRounding;
  amountRounding: AmountRounding;
}

/**
 * Timestamp evidence for one stop. Every field carries its originating source
 * so a claim can always answer "how do you know this?".
 */
export interface EvidenceEvent {
  source: string; // e.g. "samsara-geofence-entry", "manual", "eld-ping"
  confidence: "high" | "medium" | "low";
}

export interface StopEvidence {
  /** Arrival (geofence entry / DOT log in). Optional -> may be missing. */
  arrivalMs: EpochMs | null;
  /** Departure (geofence exit / DOT log out). Optional -> may be missing. */
  departureMs: EpochMs | null;
  arrivalEvidence?: EvidenceEvent;
  departureEvidence?: EvidenceEvent;
}

export interface DetentionStopInput {
  /** Facility timezone. Facility-local appointments resolve against this. */
  facilityTz: IanaTz;
  appointment: AppointmentWindow | null;
  terms: DetentionTerms;
  evidence: StopEvidence;
}

/** Reasons a stop must be reviewed before a claim can be drafted. */
export type ReviewReason =
  | "arrival_missing"
  | "departure_missing"
  | "appointment_unresolvable"
  | "appointment_ambiguous"
  | "rate_missing"
  | "free_time_missing"
  | "clock_start_ambiguous"
  | "evidence_low_confidence";

export type DetentionStatus = "ok" | "needs_review" | "no_detention";

export interface DetentionResult {
  status: DetentionStatus;
  reviewReasons: ReviewReason[];
  /**
   * Absolute time the free-time clock started ticking (later of appointment and
   * arrival by default). Null if not determinable.
   */
  clockStartMs: EpochMs | null;
  /** Absolute time billable detention began (clock start + free time). Null if n/a. */
  billableFromMs: EpochMs | null;
  /** Absolute time detention ended (departure). Null if we never saw a departure. */
  departureMs: EpochMs | null;
  /** Total elapsed detention minutes (before rounding). 0 if no detention. */
  rawMinutes: Minutes;
  /** Billable minutes after clock/free-time/rounding rules. 0 if no detention. */
  billableMinutes: Minutes;
  /** Amount before any cap. Null if rate missing. */
  grossAmountCents: Cents | null;
  /** Amount after caps, or null if undefined. */
  cappedAmountCents: Cents | null;
  appliedCaps: CapType;
  /**
   * True when the duration is estimated to an "as-of" time because the stop is
   * still open (no departure yet). Such a result is for alerts/notices only and
   * must never be used as a final claim amount.
   */
  isProvisional: boolean;
  /** Strings describing the arithmetic steps, for evidence/PDF rendering. */
  ledger: string[];
}

/** Summed, display-oriented summary used by the dashboard and claim builder. */
export interface DetentionClaimAmount {
  billableMinutes: Minutes;
  ratePerHourCents: Cents | null;
  grossAmountCents: Cents | null;
  /** Final amount to bill after caps (null if undeterminable). */
  payableCents: Cents | null;
}