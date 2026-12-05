import { describe, expect, it } from "vitest";
import { validateExtraction, toDetentionTerms, fieldProblem } from "./validate.js";

function goodExtraction(): Record<string, any> {
  return {
    hasDetentionClause: true,
    hasDetentionClauseConfidence: "high",
    freeTimeMinutes: { value: 120, quote: "Free time of two (2) hours is allowed", page: 1, confidence: "high" },
    ratePerHourCents: { value: 6000, quote: "Detention charged at $60.00 per hour", page: 1, confidence: "high" },
    capPerStopCents: { value: null, quote: "No cap", page: 1, confidence: "high" },
    capPerDayCents: { value: null, quote: null, page: null, confidence: undefined },
    clockStartRule: { value: "laterOfAppointmentAndArrival", quote: "after arrival or appointment", page: 1, confidence: "high" },
    appointmentRequired: { value: true, quote: "must check in", page: 1, confidence: "high" },
    layoverRateCents: { value: null, quote: null, page: null },
    tonuAmountCents: { value: null, quote: null, page: null },
    noticeDeadlineMinutes: { value: 1440, quote: "within 24 hours", page: 1, confidence: "medium" },
    claimDeadlineMinutes: { value: 2880, quote: "must bill within 48 hours", page: 1, confidence: "medium" },
    requiredDocuments: [{ value: "POD", quote: "copy of POD", page: 1, confidence: "medium" }],
    modelVersion: "haiku-5.5",
    promptVersion: "ratecon-v3",
    overallConfidence: "high",
  };
}

describe("validateExtraction", () => {
  it("accepts a full, cited, high-confidence extraction", () => {
    const v = validateExtraction(goodExtraction());
    expect(v.ok).toBe(true);
    expect(v.readyForUse).toBe(true);
    expect(v.needsReview).toBe(false);
    expect(v.missingDetentionClause).toBe(false);
  });

  it("flags and rejects an uncited value on a critical field", () => {
    const raw = goodExtraction();
    raw.ratePerHourCents = { value: 6000, quote: "", page: null, confidence: "high" };
    const v = validateExtraction(raw);
    expect(v.ok).toBe(true); // structurally fine
    expect(v.needsReview).toBe(true);
    expect(v.readyForUse).toBe(false);
    const rate = v.fields.find((f) => f.key === "ratePerHourCents")!;
    expect(rate.status).toBe("uncited");
    expect(fieldProblem(rate)).toContain("no supporting quote");
  });

  it("flags a missing detention clause", () => {
    const raw = goodExtraction();
    raw.hasDetentionClause = false;
    raw.hasDetentionClauseConfidence = "high";
    const v = validateExtraction(raw);
    expect(v.missingDetentionClause).toBe(true);
    expect(v.needsReview).toBe(true);
    expect(v.readyForUse).toBe(false);
  });

  it("flags an unresolved critical field", () => {
    const raw = goodExtraction();
    raw.freeTimeMinutes = { value: null, quote: null, page: null, confidence: undefined };
    const v = validateExtraction(raw);
    expect(v.fields.find((f) => f.key === "freeTimeMinutes")!.status).toBe("unresolved");
    expect(v.needsReview).toBe(true);
    expect(v.readyForUse).toBe(false);
  });

  it("flags low overall confidence", () => {
    const raw = goodExtraction();
    raw.overallConfidence = "low";
    expect(validateExtraction(raw).needsReview).toBe(true);
  });

  it("rejects malformed raw output", () => {
    const v = validateExtraction({ notAField: true });
    expect(v.ok).toBe(false);
    expect(v.errors.length).toBeGreaterThan(0);
    expect(v.readyForUse).toBe(false);
  });

  it("rejects an unknown extra top-level key (strict schema)", () => {
    const raw = goodExtraction();
    (raw as unknown as Record<string, unknown>).secret = "model printed an extra field";
    const v = validateExtraction(raw);
    expect(v.ok).toBe(false);
  });
});

describe("toDetentionTerms", () => {
  it("maps a valid extraction to engine-ready terms", () => {
    const t = toDetentionTerms(goodExtraction() as never);
    expect(t).not.toBeNull();
    expect(t!.freeTimeMinutes).toBe(120);
    expect(t!.ratePerHourCents).toBe(6000);
    expect(t!.clockStartRule).toBe("laterOfAppointmentAndArrival");
  });

  it("returns null when there is no detention clause or a critical value is missing", () => {
    const raw = goodExtraction();
    raw.ratePerHourCents = { value: null, quote: null, page: null };
    expect(toDetentionTerms(raw as never)).toBeNull();
  });
});