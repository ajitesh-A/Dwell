"use client";

import { useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import type { ClaimDraft } from "@/lib/types";
import { formatCents, formatDateTime, formatMinutes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";

export function ClaimCard({
  claim,
  onApprove,
  onReject,
}: {
  claim: ClaimDraft;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const rate = `${formatCents(claim.ratePerHourCents)}/hr`;
  const errorId = `reject-error-${claim.id}`;
  const hintId = `reject-hint-${claim.id}`;

  const openReject = () => {
    setRejecting(true);
    setReason("");
    setError(null);
  };

  const cancelReject = () => {
    setRejecting(false);
    setReason("");
    setError(null);
  };

  const confirmReject = () => {
    if (reason.trim().length < 10) {
      setError(
        `Add at least 10 characters explaining the rejection so the next reviewer can act on it.`,
      );
      textareaRef.current?.focus();
      return;
    }
    onReject(claim.id, reason.trim());
  };

  return (
    <article className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <ViewTransition name={`claim-${claim.id}`} share="text-morph" default="none">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/approvals/${claim.id}`}
                className="font-semibold hover:underline"
              >
                {claim.loadRef}
              </Link>
              <Badge>{claim.brokerName}</Badge>
            </div>
            <div className="muted mt-0.5 text-sm">{claim.facility}</div>
          </div>
        </ViewTransition>
        <div className="text-right">
          <div className="tnum text-xl font-semibold">{formatCents(claim.amountCents)}</div>
          <div className="muted text-xs">
            {claim.billableMinutes} billable min · {rate}
          </div>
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
          <span className="muted">Dwell:</span>{" "}
          {formatMinutes(claim.billableMinutes + claim.freeTimeMinutes)}
          <span className="muted"> · free time {formatMinutes(claim.freeTimeMinutes)}</span>
        </div>
      </div>

      <blockquote className="clause mt-3 px-3 py-2 text-sm">
        “{claim.clauseQuote}”
        <span className="muted"> — rate confirmation, p.{claim.clausePage}</span>
      </blockquote>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {claim.evidenceSources.map((s) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </div>

      {rejecting ? (
        <div className="mt-4 rounded-lg border p-3" style={{ borderColor: "var(--border)" }}>
          <label className="text-sm font-medium" htmlFor={`reject-${claim.id}`}>
            Why are you rejecting this claim?
          </label>
          <textarea
            ref={textareaRef}
            id={`reject-${claim.id}`}
            name={`reject-reason-${claim.id}`}
            autoComplete="off"
            className="input mt-2 min-h-20"
            placeholder="e.g. Appointment mismatch — check the gate log first."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
          />
          {error && (
            <p id={errorId} role="alert" className="mt-2 text-xs" style={{ color: "var(--danger)" }}>
              {error}
            </p>
          )}
          <div className="mt-2 flex justify-end gap-2">
            <button className="btn" onClick={cancelReject}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={confirmReject}>
              Confirm Reject
            </button>
          </div>
          <p id={hintId} className="muted mt-2 text-xs">
            A reason is required and is kept with the claim record. Minimum 10 characters.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn btn-outline-danger" onClick={openReject}>
            Reject Claim
          </button>
          <button className="btn btn-primary" onClick={() => onApprove(claim.id)}>
            Approve Claim
          </button>
        </div>
      )}
    </article>
  );
}
