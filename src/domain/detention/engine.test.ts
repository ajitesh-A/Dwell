import { describe, expect, it } from "vitest";
import { applyDailyCap, computeDetention, isClaimable } from "./engine.js";
import { DetentionTerms } from "./types.js";

const base: DetentionTerms = {
  freeTimeMinutes: 120,
  ratePerHourCents: 6000, // $60.00/h
  capPerStopCents: null,
  capPerDayCents: null,
  clockStartRule: "laterOfAppointmentAndArrival",
  minimumBillableMinutes: null,
  minutesRounding: "minute",
  amountRounding: "cent",
};

// Convenience: absolute instants around 2026-01-05 (a Monday).
const h = (hour: number) => Date.UTC(2026, 0, 5, hour, 0, 0); // 2026-01-05T{hour}:00Z
const m = (hour: number, min: number) => Date.UTC(2026, 0, 5, hour, min, 0);

function run(input: Partial<Parameters<typeof computeDetention>[0]>, asOfMs?: number) {
  return computeDetention(
    {
      facilityTz: "UTC",
      appointment: null,
      terms: base,
      evidence: { arrivalMs: null, departureMs: null },
      ...input,
    },
    asOfMs != null ? { asOfMs } : {},
  );
}

describe("computeDetention — nominal cases", () => {
  it("bills 2h detention after free time on a late/typical arrival", () => {
    const r = run({ evidence: { arrivalMs: h(10), departureMs: h(14) } });
    expect(r.status).toBe("ok");
    expect(r.reviewReasons).toEqual([]);
    expect(r.billableMinutes).toBe(120);
    expect(r.grossAmountCents).toBe(12000); // $120.00
    expect(r.cappedAmountCents).toBe(12000);
    expect(r.isProvisional).toBe(false);
    expect(isClaimable(r)).toBe(true);
  });

  it("reports no detention when within free time", () => {
    const r = run({ evidence: { arrivalMs: h(10), departureMs: m(11, 30) } });
    expect(r.status).toBe("no_detention");
    expect(r.billableMinutes).toBe(0);
    expect(r.grossAmountCents).toBeNull();
  });

  it("starts the clock at the appointment when the truck arrives early", () => {
    // Appointment 08:00 UTC, arrival 06:00 (2h early). Clock = 08:00.
    const r = run({
      appointment: { startLocal: "2026-01-05T08:00:00" },
      evidence: { arrivalMs: h(6), departureMs: h(12) },
    });
    expect(r.clockStartMs).toBe(h(8));
    expect(r.billableMinutes).toBe(120); // 10:00 -> 12:00
    expect(r.status).toBe("ok");
  });

  it("no detention when an early-arriving truck leaves before appointment+free time", () => {
    const r = run({
      appointment: { startLocal: "2026-01-05T08:00:00" },
      evidence: { arrivalMs: h(6), departureMs: m(8, 30) },
    });
    expect(r.billableMinutes).toBe(0);
    expect(r.status).toBe("no_detention");
  });

  it("bills from arrival when the appointment is earlier (late arrival)", () => {
    // Appointment 08:00, arrival 09:00. Clock = later = 09:00.
    const r = run({
      appointment: { startLocal: "2026-01-05T08:00:00" },
      evidence: { arrivalMs: h(9), departureMs: h(13) },
    });
    expect(r.clockStartMs).toBe(h(9));
    expect(r.billableMinutes).toBe(120);
    expect(r.grossAmountCents).toBe(12000);
  });
});

describe("computeDetention — contract rules", () => {
  it("honours clockStartRule=arrival, ignoring appointment", () => {
    const r = run({
      appointment: { startLocal: "2026-01-05T08:00:00" },
      terms: { ...base, clockStartRule: "arrival" },
      evidence: { arrivalMs: h(9), departureMs: h(13) },
    });
    expect(r.clockStartMs).toBe(h(9));
    expect(r.billableMinutes).toBe(120);
  });

  it("applies a per-stop cap", () => {
    const r = run({
      terms: { ...base, capPerStopCents: 10000 }, // $100 cap
      evidence: { arrivalMs: h(10), departureMs: h(16) }, // 4h -> $240 gross
    });
    expect(r.grossAmountCents).toBe(24000);
    expect(r.cappedAmountCents).toBe(10000);
    expect(r.appliedCaps).toBe("perStop");
  });

  it("rounds billable minutes up to the half hour", () => {
    const r = run({
      terms: { ...base, minutesRounding: "halfHour" },
      evidence: { arrivalMs: h(10), departureMs: m(13, 10) }, // free ends 12:00 -> 70 min
    });
    expect(r.billableMinutes).toBe(90); // 70 rounds up to 1.5h
    expect(r.grossAmountCents).toBe(9000);
  });

  it("applies a minimum billable increment", () => {
    const r = run({
      terms: { ...base, minimumBillableMinutes: 60 },
      evidence: { arrivalMs: h(10), departureMs: m(12, 5) }, // free ends 12:00 -> 5 min over
    });
    expect(r.billableMinutes).toBe(60); // padded up to the 1h minimum
    expect(r.grossAmountCents).toBe(6000);
  });

  it("rounds the amount to the whole dollar", () => {
    const r = run({
      terms: { ...base, amountRounding: "wholeDollar", ratePerHourCents: 7777 },
      evidence: { arrivalMs: h(10), departureMs: m(14, 50) }, // free ends 12:00 -> 170 min
    });
    // 170/60 * 77.77 = 220.3483 -> gross rounds to 220.35, then to $220
    expect(r.grossAmountCents).toBe(22035);
    expect(r.cappedAmountCents).toBe(22000);
  });
});

describe("computeDetention — incomplete / low-confidence evidence", () => {
  it("flags a missing departure for review (no silent guarantee)", () => {
    const r = run({ evidence: { arrivalMs: h(10), departureMs: null } });
    expect(r.status).toBe("needs_review");
    expect(r.reviewReasons).toContain("departure_missing");
    expect(r.billableMinutes).toBe(0);
    expect(isClaimable(r)).toBe(false);
  });

  it("produces a provisional amount for an open stop when asOf is supplied", () => {
    const r = run({ evidence: { arrivalMs: h(10), departureMs: null } }, h(14));
    expect(r.isProvisional).toBe(true);
    expect(r.billableMinutes).toBe(120);
    expect(r.reviewReasons).toContain("departure_missing");
    expect(r.status).toBe("needs_review");
    // ...but never claimable as final.
    expect(isClaimable(r)).toBe(false);
  });

  it("flags a missing arrival; cannot determine a clock", () => {
    const r = run({ evidence: { arrivalMs: null, departureMs: h(14) } });
    expect(r.status).toBe("needs_review");
    expect(r.reviewReasons).toContain("arrival_missing");
    expect(r.clockStartMs).toBeNull();
    expect(r.grossAmountCents).toBeNull();
  });

  it("flags an unresolved hourly rate even when math is otherwise fine", () => {
    const r = run({
      terms: { ...base, ratePerHourCents: null },
      evidence: { arrivalMs: h(10), departureMs: h(14) },
    });
    expect(r.reviewReasons).toContain("rate_missing");
    expect(r.billableMinutes).toBe(120); // duration known
    expect(r.grossAmountCents).toBeNull();
    expect(isClaimable(r)).toBe(false);
  });

  it("flags low-confidence arrival evidence", () => {
    const r = run({
      evidence: {
        arrivalMs: h(10),
        departureMs: h(14),
        arrivalEvidence: { source: "eld-ping", confidence: "low" },
      },
    });
    expect(r.reviewReasons).toContain("evidence_low_confidence");
    expect(r.status).toBe("needs_review");
  });
});

describe("computeDetention — timezones and DST", () => {
  it("resolves a facility-local appointment across the US fall-back DST boundary", () => {
    // 2026-11-01 08:00 America/New_York. DST ends 2026-11-01 02:00 local, so
    // 08:00 is EST (-5) = 13:00 UTC.
    const r = computeDetention({
      facilityTz: "America/New_York",
      appointment: { startLocal: "2026-11-01T08:00:00" },
      terms: base,
      evidence: {
        arrivalMs: Date.UTC(2026, 10, 1, 12, 0), // 12:00 UTC = 07:00 EST, early
        departureMs: Date.UTC(2026, 10, 1, 15, 0),
      },
    });
    expect(r.clockStartMs).toBe(Date.UTC(2026, 10, 1, 13, 0)); // 08:00 EST
    // clock 13:00 + 120m = 15:00 => 0 detention (leaves exactly at free-time end)
    expect(r.billableMinutes).toBe(0);
  });

  it("rejects a non-existent local time in the spring-forward gap", () => {
    // 2026-03-08 02:30 New York does not exist (DST spring forward at 02:00).
    const r = computeDetention({
      facilityTz: "America/New_York",
      appointment: { startLocal: "2026-03-08T02:30:00" },
      terms: base,
      evidence: {
        arrivalMs: Date.UTC(2026, 2, 8, 11, 0),
        departureMs: Date.UTC(2026, 2, 8, 14, 0),
      },
    });
    expect(r.reviewReasons).toContain("appointment_unresolvable");
    // clock falls back to arrival
    expect(r.billableMinutes).toBe(60);
  });
});

describe("applyDailyCap", () => {
  it("caps the sum of same-day stops", () => {
    expect(applyDailyCap([8000, 5000, 12000], 20000)).toBe(20000);
  });
  it("returns the sum when no cap", () => {
    expect(applyDailyCap([8000, 5000], null)).toBe(13000);
  });
  it("does not raise when under the cap", () => {
    expect(applyDailyCap([3000, 2000], 20000)).toBe(5000);
  });
});