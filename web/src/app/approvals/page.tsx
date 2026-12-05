import { Suspense, ViewTransition } from "react";
import { getClaims, getReviewEvents } from "@/lib/data";
import { BadgeWarning } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { ApprovalTabs, parseTab } from "./ApprovalTabs";
import { AttentionList } from "./AttentionList";
import { DecidedTable } from "./DecidedTable";
import { QueueList } from "./QueueList";

type SearchParams = Promise<{ tab?: string }>;

export default function ApprovalsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<ApprovalsFallback />}>
      <ApprovalsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ApprovalsContent({ searchParams }: { searchParams: SearchParams }) {
  const tab = parseTab((await searchParams).tab);
  const [claims, reviewEvents] = await Promise.all([getClaims(), getReviewEvents()]);

  const pending = claims.filter((c) => c.status === "pending_approval");
  const decided = claims.filter((c) => c.status !== "pending_approval");
  const counts = {
    queue: pending.length,
    attention: reviewEvents.length,
    decided: decided.length,
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Approval queue"
        sub="Every claim waits here for a human. Approve or reject each one — nothing is ever sent from this screen."
        actions={<BadgeWarning>Dev preview · fixture data</BadgeWarning>}
      />

      <ApprovalTabs tab={tab} counts={counts} />

      <ViewTransition key={tab} enter="fade-in" default="none">
        <div>
          {tab === "queue" && <QueueList claims={pending} />}
          {tab === "attention" && <AttentionList events={reviewEvents} />}
          {tab === "decided" && <DecidedTable claims={decided} />}
        </div>
      </ViewTransition>

      <p className="muted text-xs">
        Dev preview — actions update local state only. In production, an approved
        claim still requires an explicit, separate send confirmation.
      </p>
    </div>
  );
}

function ApprovalsFallback() {
  return (
    <div className="space-y-4" aria-busy="true">
      <PageHeader title="Approval queue" sub="Loading…" />
      <div className="card h-10 w-72 max-w-full" style={{ background: "var(--surface-2)" }} />
      <div className="card h-48" style={{ background: "var(--surface-2)" }} />
    </div>
  );
}
