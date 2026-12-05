"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, ViewTransition } from "react";
import type { ClaimDraft } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { UndoToast } from "@/components/ui/UndoToast";
import { ClaimCard } from "./ClaimCard";

type Toast = {
  claim: ClaimDraft;
  message: string;
};

/**
 * The only client island on the approvals route: a local, human review of the
 * queue. Decisions are optimistic with a 5s undo window; nothing leaves the
 * browser (a production send is a separate, confirmed backend step).
 */
export function QueueList({ claims }: { claims: ClaimDraft[] }) {
  const [items, setItems] = useState(claims);
  const [visible, applyRemoval] = useOptimistic(items, (state, id: string) =>
    state.filter((c) => c.id !== id),
  );
  const [, startTransition] = useTransition();
  const [toast, setToast] = useState<Toast | null>(null);
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    toastRef.current?.focus();
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const decide = (id: string, action: "approved" | "rejected") => {
    const claim = items.find((c) => c.id === id);
    if (!claim) return;

    const remaining = Math.max(0, items.length - 1);
    const tail =
      remaining === 0 ? "Queue is clear." : `${remaining} claim${remaining === 1 ? "" : "s"} still waiting.`;

    startTransition(() => {
      applyRemoval(id);
      setItems((cs) => cs.filter((c) => c.id !== id));
    });
    setToast({
      claim,
      message: `${claim.loadRef} ${action}. ${tail}`,
    });
  };

  const undo = () => {
    if (!toast) return;
    const { claim } = toast;
    startTransition(() => {
      setItems((cs) => {
        const index = claims.findIndex((c) => c.id === claim.id);
        const next = [...cs];
        next.splice(index < 0 ? 0 : Math.min(index, next.length), 0, claim);
        return next;
      });
    });
    setToast(null);
  };

  return (
    <>
      {visible.length === 0 ? (
        <EmptyState title="Queue is clear" hint="No claims are waiting for approval." />
      ) : (
        <div className="space-y-3">
          {visible.map((c) => (
            <ViewTransition key={c.id}>
              <ClaimCard
                claim={c}
                onApprove={(id) => decide(id, "approved")}
                onReject={(id) => decide(id, "rejected")}
              />
            </ViewTransition>
          ))}
        </div>
      )}

      {toast && (
        <UndoToast
          toastRef={toastRef}
          message={toast.message}
          onUndo={undo}
        />
      )}
    </>
  );
}
