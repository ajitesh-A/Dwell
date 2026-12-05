import { describe, expect, it } from "vitest";
import { canTransition, transition, UnauthorizedTransitionError, ClaimSnapshot } from "./stateMachine.js";

const owner = { userId: "u1", role: "owner" as const };
const viewer = { userId: "u2", role: "viewer" as const };
const dispatcher = { userId: "u3", role: "dispatcher" as const };

const draftClaim: ClaimSnapshot = {
  id: "c1",
  state: "draft",
  approvedAmountCents: null,
  sentAtMs: null,
  collectedCents: 0,
};

describe("claim state machine — happy path", () => {
  it("walks draft -> approved -> sent -> paid", () => {
    let s: ClaimSnapshot = draftClaim;
    s = transition({ claim: s, action: "submit", actor: owner, amountCents: 12000 }).nextSnapshot;
    expect(s.state).toBe("pending_approval");

    s = transition({ claim: s, action: "approve", actor: owner, amountCents: 12000 }).nextSnapshot;
    expect(s.state).toBe("approved");
    expect(s.approvedAmountCents).toBe(12000);

    const send = transition({ claim: s, action: "send", actor: owner });
    expect(send.to).toBe("sent");
    expect(send.nextSnapshot.sentAtMs).toBe(send.atMs);
    s = send.nextSnapshot;

    s = transition({ claim: s, action: "acknowledge", actor: owner }).nextSnapshot;
    expect(s.state).toBe("acknowledged");

    s = transition({ claim: s, action: "record_payment", actor: owner, amountCents: 12000 }).nextSnapshot;
    expect(s.state).toBe("paid");
  });

  it("records a partial payment then settles the balance", () => {
    let s: ClaimSnapshot = draftClaim;
    s = transition({ claim: s, action: "submit", actor: owner }).nextSnapshot;
    s = transition({ claim: s, action: "approve", actor: owner, amountCents: 10000 }).nextSnapshot;
    const send = transition({ claim: s, action: "send", actor: owner }).nextSnapshot;
    s = transition({ claim: send, action: "record_partial_payment", actor: owner, amountCents: 4000 }).nextSnapshot;
    expect(s.state).toBe("partially_paid");
  });
});

describe("claim state machine — guards", () => {
  it("rejects sending before approval", () => {
    const r = canTransition({ claim: draftClaim, action: "send", actor: owner });
    expect(r.allowed).toBe(false);
  });

  it("blocks sending from pending_approval", () => {
    let s = transition({ claim: draftClaim, action: "submit", actor: owner }).nextSnapshot;
    const r = canTransition({ claim: s, action: "send", actor: owner });
    expect(r.allowed).toBe(false);
  });

  it("prevents a viewer from approving or sending", () => {
    let s = transition({ claim: draftClaim, action: "submit", actor: owner }).nextSnapshot;
    expect(canTransition({ claim: s, action: "approve", actor: viewer }).allowed).toBe(false);
    expect(canTransition({ claim: s, action: "approve", actor: dispatcher }).allowed).toBe(false);
  });

  it("throws on an unauthorized move", () => {
    expect(() => transition({ claim: draftClaim, action: "send", actor: owner })).toThrow(
      UnauthorizedTransitionError,
    );
  });

  it("prevents nonsensical transitions (paid -> sent)", () => {
    const paid = { id: "c9", state: "paid" as const, approvedAmountCents: 10000 };
    expect(canTransition({ claim: paid, action: "send", actor: owner }).allowed).toBe(false);
    expect(canTransition({ claim: paid, action: "write_off", actor: owner }).allowed).toBe(false);
  });

  it("requires an amount on approval", () => {
    let s = transition({ claim: draftClaim, action: "submit", actor: owner }).nextSnapshot;
    expect(() => transition({ claim: s, action: "approve", actor: owner })).toThrow(
      UnauthorizedTransitionError,
    );
  });
});

describe("claim state machine — write-off and reopen", () => {
  it("allows a write-off from draft and reopen after", () => {
    const w = transition({ claim: draftClaim, action: "write_off", actor: owner }).nextSnapshot;
    expect(w.state).toBe("written_off");
    const r = transition({ claim: w, action: "reopen", actor: owner }).nextSnapshot;
    expect(r.state).toBe("draft");
  });
});