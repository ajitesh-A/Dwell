import { Cents } from "../../core/primitives.js";
import { DetentionResult, DetentionTerms } from "../detention/types.js";

/**
 * Claim packet builder.
 *
 * Turns a validated detention result + the contract citation from extraction
 * into a broker-ready claim draft whose every number is traceable. It refuses
 * to build from a stop that needs review or from a provisional (as-of) amount —
 * a final claim requires a real departure and sufficient evidence. This is the
 * data structure the PDF/email renderer would consume.
 */

export interface ClauseCitation {
  /** Exact contract quotation. */
  quote: string;
  /** 1-based page number in the rate confirmation. */
  page: number;
}

export interface ClaimDraftInput {
  /** Deterministic detention math result. */
  detention: DetentionResult;
  terms: DetentionTerms;
  /** The contract clause that governs this stop (from validated extraction). */
  clause: ClauseCitation;
  loadRef: string;
  carrierName: string;
  broker: { name: string; email?: string };
  facility: string;
  /** Optional: map/POD references supporting the claim. */
  supportingRefs?: string[];
}

export interface ClaimDraft {
  loadRef: string;
  carrierName: string;
  brokerName: string;
  brokerEmail?: string;
  facility: string;
  arrivalMs: number | null;
  departureMs: number | null;
  clockStartMs: number | null;
  freeTimeMinutes: number;
  billableMinutes: number;
  ratePerHourCents: Cents;
  grossAmountCents: Cents;
  payableCents: Cents;
  clause: ClauseCitation;
  evidenceSources: string[];
  supportingRefs: string[];
  ledger: string[];
  /** Human phrase for the amount line. */
  amountLabel: string;
}

/**
 * Build a claim draft, or throw a ClaimBuildError when the stop is not
 * claimable (needs review, provisional, or missing a payable amount), so a nil
 * claim can never be assembled from bad evidence.
 */
export function buildClaimDraft(input: ClaimDraftInput): ClaimDraft {
  const d = input.detention;

  // Refuse to fabricate a claim from weak evidence.
  if (d.isProvisional) {
    throw new ClaimBuildError("stop is still open (provisional as-of amount); wait for a real departure");
  }
  if (d.status === "needs_review") {
    throw new ClaimBuildError(`stop needs review before a claim can be drafted (${d.reviewReasons.join(", ")})`);
  }
  if (d.billableMinutes <= 0) {
    throw new ClaimBuildError("no billable detention; nothing to claim");
  }
  if (d.cappedAmountCents == null || input.terms.ratePerHourCents == null) {
    throw new ClaimBuildError("a payable amount is required; the extraction did not resolve a rate");
  }

  const sources = new Set<string>();
  if (d.reviewReasons.length === 0) {
    // Evidence sources are carried on the events; for now derive from the ledger-free
    // fields the engine reported. Real wiring will pass EVENT sources explicitly.
    sources.add("detention-engine");
  }

  return {
    loadRef: input.loadRef,
    carrierName: input.carrierName,
    brokerName: input.broker.name,
    brokerEmail: input.broker.email,
    facility: input.facility,
    arrivalMs: d.clockStartMs, // frozen: arrival == clock start for default rule
    departureMs: d.departureMs,
    clockStartMs: d.clockStartMs,
    freeTimeMinutes: input.terms.freeTimeMinutes ?? 0,
    billableMinutes: d.billableMinutes,
    ratePerHourCents: input.terms.ratePerHourCents,
    grossAmountCents: d.grossAmountCents as number,
    payableCents: d.cappedAmountCents as number,
    clause: input.clause,
    evidenceSources: [...sources],
    supportingRefs: input.supportingRefs ?? [],
    ledger: d.ledger,
    amountLabel: amountLabel(d.billableMinutes, d.cappedAmountCents as number, input.terms.ratePerHourCents),
  };
}

export class ClaimBuildError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClaimBuildError";
  }
}

function amountLabel(minutes: number, payableCents: Cents, ratePerHourCents: Cents): string {
  const rate = (ratePerHourCents / 100).toFixed(2);
  const timeLabel = `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  const amount = (payableCents / 100).toFixed(2);
  return `${timeLabel} @ $${rate}/hr = $${amount}`;
}