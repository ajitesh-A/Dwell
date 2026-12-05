import type { DetentionEvent } from "@/lib/types";
import { formatCents, formatDateTime } from "@/lib/format";
import { Badge, BadgeWarning } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export function AttentionList({ events }: { events: DetentionEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyState
        title="Nothing needs attention"
        hint="Every detected stop has clean evidence."
      />
    );
  }

  return (
    <div className="space-y-3">
      <p className="muted text-sm">
        These stops have an evidence or contract problem. They can never become
        claims until the issue is resolved — they are shown here so nothing
        silently disappears.
      </p>
      {events.map((e) => (
        <article key={e.id} className="card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{e.loadRef}</span>
                <Badge>{e.brokerName}</Badge>
              </div>
              <div className="muted mt-0.5 text-sm">{e.facility}</div>
            </div>
            <div className="text-right">
              {e.billableMinutes > 0 ? (
                <>
                  <div className="tnum text-lg font-semibold">{formatCents(e.amountCents)}</div>
                  <div className="muted text-xs">estimated — needs review first</div>
                </>
              ) : (
                <BadgeWarning>No claimable amount</BadgeWarning>
              )}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {e.reviewReasons.map((r) => (
              <BadgeWarning key={r}>{r}</BadgeWarning>
            ))}
          </div>
          <div className="muted mt-3 text-xs">
            Arrived {formatDateTime(e.arrivalAt)} (UTC)
            {e.departureAt ? <> · Departed {formatDateTime(e.departureAt)} (UTC)</> : " · Still on site"}
          </div>
        </article>
      ))}
    </div>
  );
}
