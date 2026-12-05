import {
  ClaimDraft,
  DashboardData,
  DetentionEvent,
} from "./types";

/**
 * Recovery-dashboard metrics.
 *
 * Definitions (04_PRD §Dashboard):
 *  - Detected: value the system found across every event and claim draft.
 *  - Claimed: approved-or-later claims only.
 *  - Collected: paid claims.
 *  - Written off: abandoned claims.
 * Rejected claims are excluded from claimed/collected but still counted as
 * detected — the leak happened either way.
 *
 * Pure functions so they are unit-testable without React or a backend.
 */

const CLAIMED_STATUSES = new Set(["approved", "sent", "paid"]);

export function computeDashboard(
  claims: readonly ClaimDraft[],
  events: readonly DetentionEvent[],
  periodLabel = "Last 30 days",
): DashboardData {
  let detectedCents = 0;
  let claimedCents = 0;
  let collectedCents = 0;
  let writtenOffCents = 0;
  let eventsDetected = 0;

  const brokers = new Map<string, { events: number; detectedCents: number; claimedCents: number; collectedCents: number }>();
  const facilities = new Map<string, { events: number; dwellMinutes: number; detectedCents: number }>();
  const drivers = new Map<string, { events: number; dwellMinutes: number; detectedCents: number }>();

  const touchBroker = (name: string) => {
    let b = brokers.get(name);
    if (!b) brokers.set(name, (b = { events: 0, detectedCents: 0, claimedCents: 0, collectedCents: 0 }));
    return b;
  };
  const touchFacility = (name: string) => {
    let f = facilities.get(name);
    if (!f) facilities.set(name, (f = { events: 0, dwellMinutes: 0, detectedCents: 0 }));
    return f;
  };
  const touchDriver = (name: string) => {
    let d = drivers.get(name);
    if (!d) drivers.set(name, (d = { events: 0, dwellMinutes: 0, detectedCents: 0 }));
    return d;
  };

  const countEvent = (
    brokerName: string,
    driverName: string,
    facility: string,
    dwellMinutes: number,
    amountCents: number,
    billable: boolean,
  ) => {
    if (!billable) return;
    eventsDetected += 1;
    detectedCents += amountCents;
    const b = touchBroker(brokerName);
    b.events += 1;
    b.detectedCents += amountCents;
    const f = touchFacility(facility);
    f.events += 1;
    f.dwellMinutes += dwellMinutes;
    f.detectedCents += amountCents;
    const d = touchDriver(driverName);
    d.events += 1;
    d.dwellMinutes += dwellMinutes;
    d.detectedCents += amountCents;
  };

  for (const c of claims) {
    const billable = c.billableMinutes > 0;
    countEvent(c.brokerName, c.driverName, c.facility, c.billableMinutes + c.freeTimeMinutes, c.amountCents, billable);
    if (CLAIMED_STATUSES.has(c.status)) claimedCents += c.amountCents;
    if (c.status === "paid") collectedCents += c.amountCents;
    if (c.status === "written_off") writtenOffCents += c.amountCents;
    if (CLAIMED_STATUSES.has(c.status)) {
      const b = touchBroker(c.brokerName);
      b.claimedCents += c.amountCents;
      if (c.status === "paid") b.collectedCents += c.amountCents;
    }
  }

  for (const e of events) {
    const billable = e.billableMinutes > 0;
    countEvent(e.brokerName, e.driverName, e.facility, e.dwellMinutes, e.amountCents, billable);
  }

  const byBroker = [...brokers.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.detectedCents - a.detectedCents || a.name.localeCompare(b.name));

  const byFacility = [...facilities.entries()]
    .map(([name, v]) => ({
      name,
      events: v.events,
      detectedCents: v.detectedCents,
      avgDwellMinutes: v.events > 0 ? Math.round(v.dwellMinutes / v.events) : 0,
    }))
    .sort((a, b) => b.detectedCents - a.detectedCents || a.name.localeCompare(b.name));

  const byDriver = [...drivers.entries()]
    .map(([name, v]) => ({
      name,
      events: v.events,
      totalDwellMinutes: v.dwellMinutes,
      avgDwellMinutes: v.events > 0 ? Math.round(v.dwellMinutes / v.events) : 0,
      detectedCents: v.detectedCents,
    }))
    .sort((a, b) => b.detectedCents - a.detectedCents || a.name.localeCompare(b.name));

  return {
    periodLabel,
    eventsDetected,
    detectedCents,
    claimedCents,
    collectedCents,
    writtenOffCents,
    captureRate: claimedCents > 0 ? collectedCents / claimedCents : 0,
    byBroker,
    byFacility,
    byDriver,
  };
}
