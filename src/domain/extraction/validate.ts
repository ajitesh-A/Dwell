import { z } from "zod";
import { CriticalField, CRITICAL_FIELDS, ExtractionOutput, extractionOutputSchema } from "./schema.js";

/**
 * Validation and gating for raw AI extractions.
 *
 * A raw extraction only becomes "ready for use" when:
 *  - it parses against the strict schema,
 *  - the contract actually has a detention clause, and
 *  - every critical field is high/medium confidence AND backed by a real quote.
 *
 * Anything else routes to human review. This is the automated tripwire against
 * fabricated clauses reaching a claim packet.
 */

export type FieldStatus = "ok" | "unresolved" | "uncited" | "low_confidence";

export interface ParsedField {
  key: string;
  status: FieldStatus;
  /** Whether this field's final value would influence a claim amount. */
  isCritical: boolean;
  value?: unknown;
  quote?: string | null;
  page?: number | null;
  confidence?: "high" | "medium" | "low";
}

export interface ExtractionValidation {
  ok: boolean;
  /** Zod errors (structural / invalid values). */
  errors: z.ZodIssue[];
  /** True when the contract appears to contain no detention clause. */
  missingDetentionClause: boolean;
  hasDetentionClause: boolean;
  fields: ParsedField[];
  critical: ParsedField[];
  /** Any critical field needs eyes. */
  needsReview: boolean;
  /** Ready to build a claim draft from. */
  readyForUse: boolean;
}

function assess(value: unknown, quote: unknown, page: unknown, confidence: unknown): FieldStatus {
  if (value == null) return "unresolved";
  if (typeof quote !== "string" || quote.trim() === "" || typeof page !== "number") return "uncited";
  if (confidence === "low") return "low_confidence";
  return "ok";
}

function asField(key: string, ctx: Record<string, unknown>): { value: unknown; quote: unknown; page: unknown; confidence: unknown } {
  const f = ctx[key] as
    | { value?: unknown; quote?: unknown; page?: unknown; confidence?: unknown }
    | undefined;
  return { value: f?.value, quote: f?.quote, page: f?.page, confidence: f?.confidence };
}

const FIELD_KEYS: (keyof ExtractionOutput)[] = [
  "freeTimeMinutes",
  "ratePerHourCents",
  "capPerStopCents",
  "capPerDayCents",
  "clockStartRule",
  "appointmentRequired",
  "layoverRateCents",
  "tonuAmountCents",
  "noticeDeadlineMinutes",
  "claimDeadlineMinutes",
];

export function validateExtraction(raw: unknown): ExtractionValidation {
  const parsed = extractionOutputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues,
      missingDetentionClause: false,
      hasDetentionClause: false,
      fields: [],
      critical: [],
      needsReview: true,
      readyForUse: false,
    };
  }
  const out = parsed.data;

  const fields: ParsedField[] = FIELD_KEYS.map((key) => {
    const f = asField(key, out as unknown as Record<string, unknown>);
    const status = assess(f.value, f.quote, f.page, f.confidence);
    return {
      key,
      status,
      isCritical: (CRITICAL_FIELDS as readonly string[]).includes(key),
      value: f.value,
      quote: f.quote as string | null,
      page: f.page as number | null,
      confidence: f.confidence as ParsedField["confidence"] | undefined,
    };
  });

  const critical: ParsedField[] = fields.filter((f) => f.isCritical);
  const needsReview =
    !out.hasDetentionClause ||
    critical.some((f) => f.status !== "ok") ||
    out.overallConfidence === "low";

  const readyForUse =
    out.hasDetentionClause &&
    out.hasDetentionClauseConfidence !== "low" &&
    critical.every((f) => f.status === "ok") &&
    out.overallConfidence !== "low";

  return {
    ok: true,
    errors: [],
    missingDetentionClause: !out.hasDetentionClause,
    hasDetentionClause: out.hasDetentionClause,
    fields,
    critical,
    needsReview,
    readyForUse,
  };
}

/** Helper: the effective detention terms in engine-ready form, or null if not usable. */
export function toDetentionTerms(out: ExtractionOutput): {
  freeTimeMinutes: number;
  ratePerHourCents: number;
  clockStartRule: NonNullable<ExtractionOutput["clockStartRule"]>["value"];
} | null {
  if (!out.hasDetentionClause) return null;
  const freeTime = (out.freeTimeMinutes as { value?: unknown } | undefined)?.value;
  const rate = (out.ratePerHourCents as { value?: unknown } | undefined)?.value;
  const rule = out.clockStartRule?.value;
  if (typeof freeTime !== "number" || typeof rate !== "number") return null;
  return {
    freeTimeMinutes: Math.round(freeTime),
    ratePerHourCents: Math.round(rate),
    clockStartRule: rule ?? "laterOfAppointmentAndArrival",
  };
}

/** Convenience for the label shown when a field is unusable. */
export function fieldProblem(f: ParsedField): string | null {
  switch (f.status) {
    case "ok":
      return null;
    case "unresolved":
      return `No ${f.key.replace(/([A-Z])/g, " $1").toLowerCase()} clause found — review the document`;
    case "uncited":
      return `Value present but no supporting quote/page — do not use without citing the original`;
    case "low_confidence":
      return `Low confidence on ${f.key.replace(/([A-Z])/g, " $1").toLowerCase()} — verify against the original`;
  }
}