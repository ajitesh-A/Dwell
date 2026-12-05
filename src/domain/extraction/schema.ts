/**
 * Structured output for AI rate-confirmation extraction.
 *
 * Design rules (from the PRD / technical roadmap):
 *  1. Every extracted value MUST carry an exact supporting quote + page number.
 *  2. A field without a citable clause is "unresolved", never a silent default.
 *  3. Fields carry a confidence; low/missing confidence routes to human review.
 *  4. Model and prompt versions are recorded on every extraction for regression.
 *
 * A claimed value without a quote, or a value we cannot tie to a quote, is a
 * validation failure — this is how we stop fabricated clauses from reaching a
 * claim packet.
 */

import { z } from "zod";
import { ClockStartRule } from "../detention/types.js";

export const confidenceSchema = z.enum(["high", "medium", "low"]).optional();

/** A single extracted field: value + citation + confidence. */
export const fieldSchema = z
  .object({
    /** The extracted value, or null when the field could not be resolved. */
    value: z.unknown(),
    /** Exact supporting quotation from the document (the clause that justifies value). */
    quote: z.string().nullable(),
    /** 1-based page number the quote appears on. */
    page: z.number().int().positive().nullable(),
    confidence: confidenceSchema,
  })
  .strict();

export type FieldExtraction<T> = z.infer<typeof fieldSchema> & { value: T };

const clockStartRuleSchema = z.enum([
  "laterOfAppointmentAndArrival",
  "arrival",
  "appointment",
  "departureFromLineup",
]);

export const extractionOutputSchema = z
  .object({
    /** Critical: does this rate confirmation contain any detention/accessorial clause at all? */
    hasDetentionClause: z.boolean(),
    hasDetentionClauseConfidence: z.enum(["high", "medium", "low"]),
    /** Free time before detention starts, in minutes. */
    freeTimeMinutes: fieldSchema.partial().optional(),
    /** Detention rate, in cents per hour. */
    ratePerHourCents: fieldSchema.partial().optional(),
    /** Per-stop cap in cents (null when contract specifies none). */
    capPerStopCents: fieldSchema.partial().optional(),
    /** Per-day cap in cents. */
    capPerDayCents: fieldSchema.partial().optional(),
    clockStartRule: fieldSchema.partial().extend({ value: clockStartRuleSchema.nullable() }).optional(),
    /** Whether an appointment/check-in is required before detention can be billed. */
    appointmentRequired: fieldSchema.partial().extend({ value: z.boolean().nullable() }).optional(),
    layoverRateCents: fieldSchema.partial().optional(),
    tonuAmountCents: fieldSchema.partial().optional(),
    /** Notice deadline, e.g. "24 hours" — kept as structured minutes when known, else raw text. */
    noticeDeadlineMinutes: fieldSchema.partial().optional(),
    noticeDeadlineRaw: fieldSchema.partial().optional(),
    /** Claim submission deadline, e.g. "within 48 hours". */
    claimDeadlineMinutes: fieldSchema.partial().optional(),
    claimDeadlineRaw: fieldSchema.partial().optional(),
    /** Required supporting documents listed in the contract. */
    requiredDocuments: z.array(fieldSchema.partial()).max(20).optional().default([]),
    /** Versioning for regression + audit. */
    modelVersion: z.string(),
    promptVersion: z.string(),
    /** Confidence that the full extraction is reliable enough to act on. */
    overallConfidence: z.enum(["high", "medium", "low"]),
  })
  .strict();

export type ExtractionOutput = z.infer<typeof extractionOutputSchema>;

/** The critical fields that must be high-quality before any claim can be drafted. */
export const CRITICAL_FIELDS = [
  "freeTimeMinutes",
  "ratePerHourCents",
  "clockStartRule",
] as const;

export type CriticalField = (typeof CRITICAL_FIELDS)[number];

/** Provide a typed accessor so we can customise the free-time/minute units. */
export type MinutesOutput = FieldExtraction<number>;
export type CentsOutput = FieldExtraction<number>;