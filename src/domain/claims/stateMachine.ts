import { Cents } from "../../core/primitives.js";

/**
 * Dwell claim lifecycle state machine.
 *
 * This is the single authority for which transitions are legal. Every transition
 * MUST be accompanied by a human actor; a claim can never move itself forward on
 * a timer (a scheduled follow-up may create a *draft* reminder, not advance
 * state). History is append-only and every event is retained.
 *
 * Enforced here (in pure logic) so the same rules apply to every entry point —
 * API, admin console, background job — never only in the UI.
 */

export type ClaimState =
  | "draft"
  | "pending_approval"
  | "approved"
  | "sent"
  | "acknowledged"
  | "disputed"
  | "partially_paid"
  | "paid"
  | "written_off";

export type ClaimAction =
  | "submit"
  | "approve"
  | "request_changes"
  | "reject"
  | "send"
  | "acknowledge"
  | "mark_disputed"
  | "record_partial_payment"
  | "record_payment"
  | "write_off"
  | "reopen";

export type ActorRole = "owner" | "billing" | "dispatcher" | "viewer";

export interface Actor {
  userId: string;
  role: ActorRole;
}

export interface ClaimSnapshot {
  /** The claim this snapshot describes (carried through every transition). */
  id: string;
  state: ClaimState;
  /** Last approved amount (cents). Non-null only after approval. */
  approvedAmountCents: Cents | null;
  /** Set when the claim is actually sent. */
  sentAtMs: number | null;
  /** Total collected so far (sum of payments). */
  collectedCents: Cents;
}

export interface PendingClaim {
  id: string;
  state: ClaimState;
  approvedAmountCents: Cents | null;
}

/** Roles that may approve/send/record money/payments. Dispatchers and viewers cannot. */
const roleFor = (r: ActorRole) => r === "owner" || r === "billing";

/** Legal (from, action) -> to transitions. */
const TRANSITIONS: Record<ClaimState, Partial<Record<ClaimAction, ClaimState>>> = {
  draft: {
    submit: "pending_approval",
    write_off: "written_off",
  },
  pending_approval: {
    approve: "approved",
    request_changes: "draft",
    reject: "written_off",
  },
  approved: {
    send: "sent",
    request_changes: "pending_approval", // reviewer made an edit
  },
  sent: {
    acknowledge: "acknowledged",
    mark_disputed: "disputed",
    record_partial_payment: "partially_paid",
    record_payment: "paid",
    write_off: "written_off",
  },
  acknowledged: {
    mark_disputed: "disputed",
    record_partial_payment: "partially_paid",
    record_payment: "paid",
    write_off: "written_off",
  },
  disputed: {
    acknowledge: "acknowledged", // dispute resolved/rebutted
    record_partial_payment: "partially_paid",
    record_payment: "paid",
    write_off: "written_off",
  },
  partially_paid: {
    record_payment: "paid", // balance settled
    write_off: "written_off", // remainder written off
  },
  paid: {},
  written_off: {
    reopen: "draft",
  },
};

export interface TransitionGuard {
  allowed: boolean;
  reason?: string;
}

export interface TransitionRequest {
  claim: PendingClaim;
  action: ClaimAction;
  actor: Actor;
  nowMs?: number;
  /** For record_payment / record_partial_payment: the amount being applied. */
  amountCents?: Cents;
  balanceCents?: Cents;
}

export interface TransitionResult {
  from: ClaimState;
  to: ClaimState;
  action: ClaimAction;
  actor: Actor;
  atMs: number;
  nextSnapshot: ClaimSnapshot;
  /** Human-readable ledger describing the event. */
  note: string;
}

/**
 * Check whether a transition is allowed, returning the reason when it is not.
 * Sends the role guard because approving/emitting a claim affects a real broker
 * relationship and real money.
 */
export function canTransition(req: TransitionRequest): TransitionGuard {
  const { claim, action, actor } = req;

  const dest = TRANSITIONS[claim.state][action];
  if (!dest) {
    return { allowed: false, reason: `${action} is not a legal move from state ${claim.state}` };
  }

  switch (action) {
    case "approve":
    case "send":
    case "record_partial_payment":
    case "record_payment":
    case "write_off":
      if (!roleFor(actor.role)) {
        return { allowed: false, reason: `role ${actor.role} may not perform ${action}` };
      }
      break;
    case "send":
      if (claim.state !== "approved") {
        return { allowed: false, reason: "claim must be approved before it can be sent" };
      }
      break;
    default:
      break;
  }

  return { allowed: true };
}

/** Apply a transition, throwing on an illegal or unauthorized move. */
export function transition(req: TransitionRequest): TransitionResult {
  const guard = canTransition(req);
  if (!guard.allowed) throw new UnauthorizedTransitionError(guard.reason ?? "transition not allowed");

  const from = req.claim.state;
  const to = TRANSITIONS[from][req.action] as ClaimState;
  const atMs = req.nowMs ?? Date.now();

  // Build the next snapshot.
  const nextSnapshot: ClaimSnapshot = {
    id: req.claim.id,
    state: to,
    approvedAmountCents: req.claim.approvedAmountCents,
    sentAtMs: from === "approved" && req.action === "send" ? atMs : null,
    collectedCents: 0,
  };
  if (req.action === "approve") {
    if (req.amountCents == null) throw new UnauthorizedTransitionError("approval requires an amount");
    nextSnapshot.approvedAmountCents = req.amountCents;
  }
  if (req.action === "record_payment") {
    nextSnapshot.collectedCents = (req.balanceCents ?? req.amountCents ?? 0) + (req.amountCents ?? 0);
    nextSnapshot.state = "paid";
  }
  if (req.action === "record_partial_payment") {
    nextSnapshot.collectedCents = req.amountCents ?? 0;
  }

  const note = describeAction(req.action, from, to);
  return { from, to, action: req.action, actor: req.actor, atMs, nextSnapshot, note };
}

function describeAction(action: ClaimAction, from: ClaimState, to: ClaimState): string {
  const map: Record<ClaimAction, string> = {
    submit: `Submitting for review`,
    approve: `Approved for send`,
    request_changes: `Changes requested (moved to ${to.replace(/_/g, " ")})`,
    reject: `Rejected — claim written off`,
    send: `Sent to broker`,
    acknowledge: `Broker acknowledged`,
    mark_disputed: `Marked disputed`,
    record_partial_payment: `Partial payment recorded`,
    record_payment: `Payment recorded`,
    write_off: `Written off`,
    reopen: `Reopened for revision`,
  };
  return map[action] ?? action;
}

export class UnauthorizedTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedTransitionError";
  }
}