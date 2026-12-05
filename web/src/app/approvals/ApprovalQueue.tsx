"use client";

import { useState } from "react";
import {
  ClaimDraft,
  ClaimStatus,
  DetentionEvent,
} from "@/lib/types";
import { clockStartLabel } from "@/lib/format";
import { formatCents, formatDateTime, formatMinutes } from "@/lib/format";

type Tab = "queue" | "attention" | "decided";

const STATUS_BADGE: Record<ClaimStatus, { label: string; cls: string }> = {
  pending_approval: { label: "Pending approval", cls: "badge-warning" },
  approved: { label: "Approved", cls: "badge-accent" },
  rejected: { label: "Rejected", cls: "badge-danger" },
  sent: { label: "Sent", cls: "badge-accent" },
  paid: { label: "Paid", cls: "badge-success" },
  written_off: { label: "Written off", cls: "" },
};

function Tabs({
  tab,
  onTab,
  counts,
}: {
  tab: Tab;
  onTab: (t: Tab) => void;
  counts: Record<Tab, number>;
}) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "queue", label: "Queue" },
    { id: "attention", label: "Needs attention" },
    { id: "decided", label: "Decided" },
  ];
  return (
    <div className="card inline-flex gap-1 p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`tab ${tab === t.id ? "tab-active" : ""}`}
          onClick={() => onTab(t.id)}
        >
          {t.label}
          <span className="muted ml-1.5 text-xs">{counts[t.id]}</span>
        </button>
      ))}
    </div>
  );
}

function ClaimCard({
  claim,
  onApprove,
  onReject,
  rejecting,
  reason,
  onReason,
  onConfirmReject,
  onCancelReject,
}: {
  claim: ClaimDraft;
  onApprove: () => void;
  onReject: () => void;
  rejecting: boolean;
  reason: string;
  onReason: (v: string) => void;
  onConfirmReject: () => void;
  onCancelReject: () => void;
}) {
  const rate = `$${(claim.ratePerHourCents / 100).toFixed(2)}/hr`;
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{claim.loadRef}</span>
            <span className="badge">{claim.brokerName}</span>
          </div>
          <div className="muted mt-0.5 text-sm">{claim.facility}</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-semibold">{formatCents(claim.amountCents)}</div>
          <div className="muted text-xs">{claim.billableMinutes} billable min · {rate}</div>
        </div>
      </div>

      <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
        <div>
          <span className="muted">Arrived:</span> {formatDateTime(claim.arrivalAt)} (UTC)
        </div>
        <div>
          <span className="muted">Departed:</span> {formatDateTime(claim.departureAt)} (UTC)
        </div>
        <div>
          <span className="muted">Dwell:</span> {formatMinutes(claim.billableMinutes + claim.freeTimeMinutes)}
          <span className="muted"> · free time {formatMinutes(claim.freeTimeMinutes)}</span>
        </div>
      </div>

      <blockquote className="clause mt-3 px-3 py-2 text-sm">
        “{claim.clauseQuote}”
        <span className="muted"> — rate confirmation, p.{claim.clausePage}</span>
      </blockquote>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {claim.evidenceSources.map((s) => (
          <span key={s} className="badge">
            {s}
          </span>
        ))}
      </div>

      {rejecting ? (
        <div className="mt-4 rounded-lg border p-3" style={{ borderColor: "var(--border)" }}>
          <label className="text-sm font-medium" htmlFor={`reject-${claim.id}`}>
            Why are you rejecting this claim?
          </label>
          <textarea
            id={`reject-${claim.id}`}
            className="input mt-2 min-h-20"
            placeholder="e.g. Appointment mismatch — check the gate log first."
            value={reason}
            onChange={(e) => onReason(e.target.value)}
          />
          <div className="mt-2 flex justify-end gap-2">
            <button className="btn" onClick={onCancelReject}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              disabled={reason.trim().length < 10}
              onClick={onConfirmReject}
            >
              Confirm reject
            </button>
          </div>
          <p className="muted mt-2 text-xs">
            A reason is required and is kept with the claim record. Minimum 10 characters.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn btn-outline-danger" onClick={onReject}>
            Reject
          </button>
          <button className="btn btn-primary" onClick={onApprove}>
            Approve claim
          </button>
        </div>
      )}
    </div>
  );
}

export function ApprovalQueue({
  claims: initialClaims,
  reviewEvents,
}: {
  claims: ClaimDraft[];
  reviewEvents: DetentionEvent[];
}) {
  const [claims, setClaims] = useState(initialClaims);
  const [tab, setTab] = useState<Tab>("queue");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [approvedCount, setApprovedCount] = useState(0);

  const pending = claims.filter((c) => c.status === "pending_approval");
  const decided = claims.filter((c) => c.status !== "pending_approval");

  const approve = (id: string) => {
    setClaims((cs) => cs.map((c) => (c.id === id ? { ...c, status: "approved" } : c)));
    setApprovedCount((n) => n + 1);
    setRejectingId(null);
    setReason("");
  };

  const confirmReject = (id: string) => {
    if (reason.trim().length < 10) return;
    setClaims((cs) =>
      cs.map((c) =>
        c.id === id ? { ...c, status: "rejected", rejectionReason: reason.trim() } : c,
      ),
    );
    setRejectingId(null);
    setReason("");
  };

  const counts: Record<Tab, number> = {
    queue: pending.length,
    attention: reviewEvents.length,
    decided: decided.length,
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Approval queue</h1>
          <p className="muted text-sm">
            Every claim waits here for a human. Approve or reject each one — nothing is
            ever sent from this screen.
          </p>
        </div>
        {approvedCount > 0 && (
          <span className="badge badge-success">Approved this session: {approvedCount}</span>
        )}
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs tab={tab} onTab={setTab} counts={counts} />
        <span className="badge badge-warning">Dev preview · fixture data</span>
      </div>

      {tab === "queue" && (
        <div className="space-y-3">
          {pending.length === 0 && (
            <div className="card p-8 text-center">
              <p className="font-medium">Queue is clear</p>
              <p className="muted mt-1 text-sm">No claims are waiting for approval.</p>
            </div>
          )}
          {pending.map((c) => (
            <ClaimCard
              key={c.id}
              claim={c}
              rejecting={rejectingId === c.id}
              reason={rejectingId === c.id ? reason : ""}
              onReason={setReason}
              onApprove={() => approve(c.id)}
              onReject={() => {
                setRejectingId(c.id);
                setReason("");
              }}
              onConfirmReject={() => confirmReject(c.id)}
              onCancelReject={() => setRejectingId(null)}
            />
          ))}
        </div>
      )}

      {tab === "attention" && (
        <div className="space-y-3">
          <p className="muted text-sm">
            These stops have an evidence or contract problem. They can never become
            claims until the issue is resolved — they are shown here so nothing
            silently disappears.
          </p>
          {reviewEvents.map((e) => (
            <div key={e.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{e.loadRef}</span>
                    <span className="badge">{e.brokerName}</span>
                  </div>
                  <div className="muted mt-0.5 text-sm">{e.facility}</div>
                </div>
                <div className="text-right">
                  {e.billableMinutes > 0 ? (
                    <>
                      <div className="text-lg font-semibold">{formatCents(e.amountCents)}</div>
                      <div className="muted text-xs">estimated — needs review first</div>
                    </>
                  ) : (
                    <span className="badge badge-warning">No claimable amount</span>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {e.reviewReasons.map((r) => (
                  <span key={r} className="badge badge-warning">
                    {r}
                  </span>
                ))}
              </div>
              <div className="muted mt-3 text-xs">
                {e.arrivalAt && <>Arrived {formatDateTime(e.arrivalAt)} (UTC)</>}
                {e.departureAt ? <> · Departed {formatDateTime(e.departureAt)} (UTC)</> : " · Still on site"}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "decided" && (
        <div className="card overflow-hidden">
          {decided.length === 0 ? (
            <p className="muted p-6 text-center text-sm">Nothing decided yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr>
                    <th className="th">Load</th>
                    <th className="th">Broker</th>
                    <th className="th">Amount</th>
                    <th className="th">Status</th>
                    <th className="th">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {decided.map((c) => {
                    const b = STATUS_BADGE[c.status];
                    return (
                      <tr key={c.id}>
                        <td className="td font-medium">{c.loadRef}</td>
                        <td className="td">{c.brokerName}</td>
                        <td className="td">{formatCents(c.amountCents)}</td>
                        <td className="td">
                          <span className={`badge ${b.cls}`}>{b.label}</span>
                        </td>
                        <td className="td muted max-w-80 text-xs">
                          {c.rejectionReason ?? "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="muted text-xs">
        Dev preview — actions update local state only. In production, an approved
        claim still requires an explicit, separate send confirmation; the clock-start
        rule shown on rate cons defaults to {clockStartLabel("laterOfAppointmentAndArrival")}.
      </p>
    </div>
  );
}
