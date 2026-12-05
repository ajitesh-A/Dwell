"use client";

import { ViewTransition, useState } from "react";
import type { ClaimDraft } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClaimCard } from "./ClaimCard";

/** The only client island on the approvals route: local review of the queue. */
export function QueueList({ claims }: { claims: ClaimDraft[] }) {
  const [items, setItems] = useState(claims);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const approve = (id: string) => {
    setItems((cs) => cs.filter((c) => c.id !== id));
    setRejectingId(null);
    setReason("");
  };

  const confirmReject = (id: string) => {
    if (reason.trim().length < 10) return;
    setItems((cs) => cs.filter((c) => c.id !== id));
    setRejectingId(null);
    setReason("");
  };

  if (items.length === 0) {
    return (
      <EmptyState
        title="Queue is clear"
        hint="No claims are waiting for approval."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((c) => (
        <ViewTransition key={c.id}>
          <ClaimCard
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
        </ViewTransition>
      ))}
    </div>
  );
}
