import { describe, expect, it } from "vitest";
import { computeDashboard } from "./metrics";
import { ClaimDraft, DetentionEvent } from "./types";

const claim = (over: Partial<ClaimDraft> & Pick<ClaimDraft, "id" | "status">): ClaimDraft => ({
  loadRef: `L-${over.id}`,
  brokerName: "Broker A",
  driverName: "Driver A",
  facility: "Facility X",
  arrivalAt: "2026-11-20T10:00:00Z",
  departureAt: "2026-11-20T14:00:00Z",
  freeTimeMinutes: 120,
  billableMinutes: 120,
  ratePerHourCents: 6000,
  amountCents: 12000,
  clauseQuote: "Detention $60/hr after 2 hours.",
  clausePage: 1,
  evidenceSources: ["samsara-geofence"],
  ...over,
});

const event = (over: Partial<DetentionEvent> & Pick<DetentionEvent, "id">): DetentionEvent => ({
  loadRef: `L-${over.id}`,
  brokerName: "Broker A",
  driverName: "Driver A",
  facility: "Facility X",
  arrivalAt: "2026-11-20T10:00:00Z",
  departureAt: "2026-11-20T14:00:00Z",
  dwellMinutes: 240,
  freeTimeMinutes: 120,
  billableMinutes: 120,
  ratePerHourCents: 6000,
  amountCents: 12000,
  status: "needs_review",
  reviewReasons: ["rate_missing"],
  evidenceSources: ["manual"],
  ...over,
});

describe("computeDashboard", () => {
  it("counts detected across claims and events without double counting", () => {
    const d = computeDashboard(
      [
        claim({ id: "c1", status: "paid" }),
        claim({ id: "c2", status: "approved", amountCents: 6000 }),
        claim({ id: "c3", status: "rejected", amountCents: 3000 }),
      ],
      [event({ id: "e1" })],
    );
    // detected = paid + approved + rejected claims + the open event
    expect(d.detectedCents).toBe(12000 + 6000 + 3000 + 12000);
    expect(d.eventsDetected).toBe(4);
    // claimed = approved + paid only
    expect(d.claimedCents).toBe(18000);
    expect(d.collectedCents).toBe(12000);
    expect(d.captureRate).toBeCloseTo(12000 / 18000, 5);
    expect(d.writtenOffCents).toBe(0);
  });

  it("rolls up by broker and by facility", () => {
    const d = computeDashboard(
      [claim({ id: "c1", status: "approved", brokerName: "Broker B", facility: "Facility Y" })],
      [
        event({ id: "e1", brokerName: "Broker A", facility: "Facility X" }),
        event({
          id: "e2",
          brokerName: "Broker A",
          facility: "Facility X",
          billableMinutes: 0,
          dwellMinutes: 60,
        }),
      ],
    );
    expect(d.byBroker.map((b) => b.name)).toEqual(["Broker A", "Broker B"]);
    expect(d.byBroker[1]).toMatchObject({ events: 1, detectedCents: 12000, claimedCents: 12000 });
    // non-billable events don't count as events or dollars
    expect(d.byFacility[0]).toMatchObject({
      name: "Facility X",
      events: 1,
      detectedCents: 12000,
      avgDwellMinutes: 240,
    });
    expect(d.byFacility).toHaveLength(2);
  });

  it("rolls up by driver with average dwell", () => {
    const d = computeDashboard(
      [claim({ id: "c1", status: "approved", driverName: "Driver B" })],
      [
        event({ id: "e1", driverName: "Driver A" }),
        event({ id: "e2", driverName: "Driver A", billableMinutes: 0, dwellMinutes: 60 }),
      ],
    );
    expect(d.byDriver.map((x) => x.name)).toEqual(["Driver A", "Driver B"]);
    expect(d.byDriver[0]).toMatchObject({
      events: 1,
      totalDwellMinutes: 240,
      avgDwellMinutes: 240,
      detectedCents: 12000,
    });
  });

  it("handles empty input", () => {
    const d = computeDashboard([], []);
    expect(d.eventsDetected).toBe(0);
    expect(d.captureRate).toBe(0);
    expect(d.byBroker).toEqual([]);
  });
});
