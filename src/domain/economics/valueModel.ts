import { Cents } from "../../core/primitives.js";

/**
 * Customer ROI model (mirrors `Dwell_Budget_v2.xlsx › ValueModel`).
 *
 * Every input is a hypothesis to validate in interviews / the concierge audit —
 * this module exists so the founder and the carrier can see which assumptions
 * drive value, and to qualify prospects on live data. It NEVER produces a
 * "guaranteed" figure; it always shows the arithmetic.
 */

export interface ValueModelInput {
  trucks: number;
  stopsPerTruckPerWeek: number;
  /** Share of stops that accrue billable detention (e.g. 0.10). */
  billableDetentionShare: number;
  avgBillableHours: number;
  /** Detention rate per hour, in USD. */
  ratePerHourUsd: number;
  /** Share currently collected (without Dwell), 0..1. */
  collectedTodayShare: number;
  /** Share collected with Dwell, 0..1. */
  collectedWithDwellShare: number;
  /** Dwell monthly price for this fleet, USD. */
  pricePerMonthUsd: number;
}

export interface ValueModelOutput {
  detentionEventsPerYear: number;
  billableDetentionValuePerYearUsd: number;
  billableDetentionValuePerMonthUsd: number;
  collectedPerMonthTodayUsd: number;
  collectedPerMonthWithDwellUsd: number;
  incrementalRecoveryPerMonthUsd: number;
  /** Return multiple on the Dwell price (incremental / price). */
  roiMultiple: number;
  /** Dwell price as a share of incremental recovery. */
  priceShareOfIncremental: number;
}

export const DEFAULT_VALUE_MODEL: ValueModelInput = {
  trucks: 35,
  stopsPerTruckPerWeek: 5,
  billableDetentionShare: 0.1,
  avgBillableHours: 1.4,
  ratePerHourUsd: 60,
  collectedTodayShare: 0.4,
  collectedWithDwellShare: 0.7,
  pricePerMonthUsd: 800,
};

/** Runs the daily-deterministic ROI arithmetic. */
export function computeValueModel(input: ValueModelInput): ValueModelOutput {
  const events = input.trucks * input.stopsPerTruckPerWeek * 52 * input.billableDetentionShare;
  const annual = events * input.avgBillableHours * input.ratePerHourUsd;
  const monthly = annual / 12;
  const today = monthly * input.collectedTodayShare;
  const withDwell = monthly * input.collectedWithDwellShare;
  const incremental = withDwell - today;
  const roi = input.pricePerMonthUsd > 0 ? incremental / input.pricePerMonthUsd : 0;

  return {
    detentionEventsPerYear: events,
    billableDetentionValuePerYearUsd: annual,
    billableDetentionValuePerMonthUsd: monthly,
    collectedPerMonthTodayUsd: today,
    collectedPerMonthWithDwellUsd: withDwell,
    incrementalRecoveryPerMonthUsd: incremental,
    roiMultiple: roi,
    priceShareOfIncremental: incremental > 0 ? input.pricePerMonthUsd / incremental : Infinity,
  };
}

/**
 * Customer qualification: a fleet is economically viable when the modelled
 * incremental recovery meaningfully exceeds the price. The PRD/business plan set
 * ~5% billable-detention share as the floor at base pricing; this is a fast
 * screening, not a promise.
 */
export interface ProspectQualification {
  viable: boolean;
  roiMultiple: number;
  incrementalRecoveryPerMonthUsd: number;
  /** Breakeven billable-detention share at the given price. */
  breakevenShare: number;
  reason: string;
}

export function qualifyProspect(input: ValueModelInput): ProspectQualification {
  const out = computeValueModel(input);
  const breakeven = breakevenDetentionShare(input);
  return {
    viable: out.roiMultiple >= 1.5,
    roiMultiple: out.roiMultiple,
    incrementalRecoveryPerMonthUsd: out.incrementalRecoveryPerMonthUsd,
    breakevenShare: breakeven,
    reason: out.roiMultiple >= 1.5
      ? "Qualified — modelled recovery at least 1.5x the price"
      : "Weak — modelled recovery below 1.5x price; verify live detention share before pilot",
  };
}

/**
 * Breakeven billable-detention share given the other parameters — the share at
 * which incremental recovery just equals the price. Useful for a first call.
 */
export function breakevenDetentionShare(input: Omit<ValueModelInput, "breakevenShare">): number {
  const shareGap = input.collectedWithDwellShare - input.collectedTodayShare;
  if (shareGap <= 0) return Infinity;
  const eventsPerTruckPerYear = input.stopsPerTruckPerWeek * 52;
  const valuePerEventUsd = input.avgBillableHours * input.ratePerHourUsd;
  const annualValue = input.trucks * eventsPerTruckPerYear * valuePerEventUsd;
  const priceAnnual = input.pricePerMonthUsd * 12;
  return priceAnnual / (annualValue * shareGap);
}

/**
 * Dwell unit economics (COGS per customer). Mirrors the Business Plan 6.3
 * definitions: AI + ELD data + variable infra + payment fees.
 */
export interface UnitEconomicsInput {
  /** Blended monthly revenue per customer (ARPA). */
  arpaUsd: number;
  /** Trucks per customer, for per-truck ELD costs. */
  trucks: number;
  aiCostPerCustomerUsd: number;
  eldDataCostPerTruckUsd: number;
  otherVariableInfraPerCustomerUsd: number;
  /** Payment processing, as a fraction (e.g. 0.02). */
  paymentFeeFraction: number;
}

export interface UnitEconomicsOutput {
  variableCostsUsd: number;
  grossMargin: number; // 0..1
  costPerRecoveredDollarUsd?: number;
}

export function computeUnitEconomics(input: UnitEconomicsInput): UnitEconomicsOutput {
  const eld = input.eldDataCostPerTruckUsd * input.trucks;
  const variable = input.aiCostPerCustomerUsd + eld + input.otherVariableInfraPerCustomerUsd;
  const fees = input.arpaUsd * input.paymentFeeFraction;
  const total = variable + fees;
  return {
    variableCostsUsd: total,
    grossMargin: input.arpaUsd > 0 ? (input.arpaUsd - total) / input.arpaUsd : 0,
  };
}

export function toCentsUsd(usd: number): Cents {
  return Math.round(usd * 100);
}