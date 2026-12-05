/**
 * Frontend DTOs — the contract between the UI and whatever backend serves it.
 *
 * The backend is owned by the co-founder (see DECISIONS.md D-09). These shapes
 * are the only thing the UI depends on: `lib/data.ts` is the single seam that
 * currently returns dev fixture data and will later return real API responses.
 * If the backend needs different shapes, change them here and the type errors
 * will point at every screen to fix.
 */

export type ClaimStatus =
  | "pending_approval"
  | "approved"
  | "rejected"
  | "sent"
  | "paid"
  | "written_off";

/** A stop open for review that is NOT yet a claim draft (missing evidence). */
export type EventStatus = "ready" | "needs_review";

export interface ClaimDraft {
  id: string;
  loadRef: string;
  brokerName: string;
  /** The driver who sat through the dwell — analytics attribution only. */
  driverName: string;
  facility: string;
  /** ISO instants. Rendered in UTC everywhere for hydration-safe output. */
  arrivalAt: string;
  departureAt: string;
  freeTimeMinutes: number;
  billableMinutes: number;
  ratePerHourCents: number;
  /** Payable amount after caps — what the claim asks the broker to pay. */
  amountCents: number;
  /** The contract clause that justifies the charge. */
  clauseQuote: string;
  clausePage: number;
  evidenceSources: string[];
  status: ClaimStatus;
  /** Required when status === "rejected". */
  rejectionReason?: string;
}

export interface DetentionEvent {
  id: string;
  loadRef: string;
  brokerName: string;
  driverName: string;
  facility: string;
  arrivalAt: string;
  departureAt: string | null;
  /** Total time on site (arrival → departure). */
  dwellMinutes: number;
  freeTimeMinutes: number;
  billableMinutes: number;
  ratePerHourCents: number;
  amountCents: number;
  status: EventStatus;
  /** Why it needs a human before a claim can be drafted. */
  reviewReasons: string[];
  evidenceSources: string[];
}

export interface BrokerRollup {
  name: string;
  events: number;
  detectedCents: number;
  claimedCents: number;
  collectedCents: number;
}

export interface FacilityRollup {
  name: string;
  events: number;
  avgDwellMinutes: number;
  detectedCents: number;
}

export interface DriverRollup {
  name: string;
  events: number;
  totalDwellMinutes: number;
  avgDwellMinutes: number;
  detectedCents: number;
}

export interface DashboardData {
  periodLabel: string;
  eventsDetected: number;
  detectedCents: number;
  claimedCents: number;
  collectedCents: number;
  writtenOffCents: number;
  /** collected / claimed, 0 when nothing claimed yet. */
  captureRate: number;
  byBroker: BrokerRollup[];
  byFacility: FacilityRollup[];
  byDriver: DriverRollup[];
}

export type DocStatus = "extracted" | "processing" | "needs_review" | "failed";

/* ---------- Accounts (backend owns real auth; these are the UI shapes) ---------- */

export type UserRole = "owner" | "dispatcher" | "viewer";
export type UserStatus = "active" | "invited" | "disabled";

export interface OrgInfo {
  name: string;
  plan: string;
  /** Fleet size in power units (the 10–100 segment Dwell serves). */
  powerUnits: number;
  mcNumber: string;
}

export interface OrgMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  /** ISO instant, or null for never-active (invited) members. */
  lastActiveAt: string | null;
}

export interface RateConDoc {
  id: string;
  fileName: string;
  brokerName: string;
  uploadedAt: string;
  pageCount: number;
  format: "digital" | "scanned";
  status: DocStatus;
  hasDetentionClause: boolean;
  extraction: {
    freeTimeMinutes: number | null;
    ratePerHourCents: number | null;
    clockStartRule: string | null;
    /** The quoted clause and its page — every value must be traceable. */
    citation: { quote: string; page: number } | null;
  } | null;
  /** Human-readable problems flagged for this document. */
  issues: string[];
}
