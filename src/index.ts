/**
 * Dwell domain core — top-level exports.
 *
 * This package holds the pure, testable brains of Dwell: deterministic
 * detention math, the claim lifecycle state machine, AI-extraction validation,
 * and the economics model. All of it is credential-free and safe to use without
 * any external integration.
 */

export * from "./core/primitives.js";
export * from "./core/timezone.js";

export * from "./domain/detention/types.js";
export { computeDetention, applyDailyCap, isClaimable } from "./domain/detention/engine.js";

export {
  transition,
  canTransition,
  UnauthorizedTransitionError,
  type ClaimState,
  type ClaimAction,
  type Actor,
  type ClaimSnapshot,
} from "./domain/claims/stateMachine.js";
export { buildClaimDraft, ClaimBuildError, type ClaimDraft } from "./domain/claims/claimBuilder.js";

export {
  extractionOutputSchema,
  CRITICAL_FIELDS,
  type ExtractionOutput,
  type FieldExtraction,
} from "./domain/extraction/schema.js";
export { validateExtraction, toDetentionTerms } from "./domain/extraction/validate.js";

export {
  computeValueModel,
  computeUnitEconomics,
  breakevenDetentionShare,
  qualifyProspect,
  DEFAULT_VALUE_MODEL,
  type ValueModelInput,
  type ValueModelOutput,
} from "./domain/economics/valueModel.js";