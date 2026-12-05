import { describe, expect, it } from "vitest";
import { computeDetention } from "../detention/engine.js";
import { DetentionTerms } from "../detention/types.js";
import { buildClaimDraft, ClaimBuildError } from "./claimBuilder.js";

const terms: DetentionTerms = {
  freeTimeMinutes: 120,
  ratePerHourCents: 6000,
  capPerStopCents: null,
  capPerDayCents: null,
  clockStartRule: "laterOfAppointmentAndArrival",
  minimumBillableMinutes: null,
  minutesRounding: "minute",
  amountRounding: "cent",
};

const arrival = Date.UTC(2026, 0, 5, 10, 0);
const departure = Date.UTC(2026, 0, 5, 14, 0); // 2h detention

const baseInput = {
  detention: computeDetention({
    facilityTz: "UTC",
    appointment: null,
    terms,
    evidence: { arrivalMs: arrival, departureMs: departure },
  }),
  terms,
  clause: { quote: "Detention charged at $60.00/hr after two (2) hours free time.", page: 1 },
  loadRef: "LOAD-1001",
  carrierName: "Acme Carriers Inc",
  broker: { name: "BrokerCo", email: "ap@brokerco.com" },
  facility: "DC Chicago",
};

describe("buildClaimDraft", () => {
  it("assembles a traceable claim from a clean detention result", () => {
    const c = buildClaimDraft(baseInput);
    expect(c.loadRef).toBe("LOAD-1001");
    expect(c.billableMinutes).toBe(120);
    expect(c.grossAmountCents).toBe(12000);
    expect(c.payableCents).toBe(12000);
    expect(c.clause.page).toBe(1);
    expect(c.amountLabel).toBe("2h 0m @ $60.00/hr = $120.00");
    expect(c.ledger.length).toBeGreaterThan(0);
  });

  it("refuses to build from a stop that needs review", () => {
    const detention = computeDetention({
      facilityTz: "UTC",
      appointment: null,
      terms,
      evidence: { arrivalMs: arrival, departureMs: null }, // departure missing
    });
    expect(detention.status).toBe("needs_review");
    expect(() => buildClaimDraft({ ...baseInput, detention })).toThrow(ClaimBuildError);
  });

  it("refuses a provisional (open-stop) amount", () => {
    const detention = computeDetention(
      { facilityTz: "UTC", appointment: null, terms, evidence: { arrivalMs: arrival, departureMs: null } },
      { asOfMs: departure },
    );
    expect(detention.isProvisional).toBe(true);
    expect(() => buildClaimDraft({ ...baseInput, detention })).toThrow(/still open/);
  });

  it("refuses when there is no billable detention", () => {
    const detention = computeDetention({
      facilityTz: "UTC",
      appointment: null,
      terms,
      evidence: { arrivalMs: arrival, departureMs: arrival + 60_000 }, // 1 min < free
    });
    expect(() => buildClaimDraft({ ...baseInput, detention })).toThrow(/nothing to claim/);
  });
});