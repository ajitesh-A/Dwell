import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClaimById } from "@/lib/data";
import { formatCents, formatDateTime, formatMinutes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { KpiTile } from "@/components/ui/KpiTile";
import { ClaimStatusBadge } from "@/components/StatusBadge";

export default async function ClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const claim = await getClaimById(id);
  if (!claim) notFound();

  const dwellMinutes = claim.billableMinutes + claim.freeTimeMinutes;
  const impliedAmountCents = Math.round((claim.billableMinutes / 60) * claim.ratePerHourCents);
  const exact = impliedAmountCents === claim.amountCents;

  return (
    <div className="space-y-4">
      <Link href="/approvals" className="muted text-sm hover:underline">
        ← Back to approvals
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-2">
        <ViewTransition name={`claim-${claim.id}`} share="text-morph" default="none">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold">{claim.loadRef}</h1>
            <p className="muted text-sm">
              {claim.brokerName} · {claim.facility}
            </p>
          </div>
        </ViewTransition>
        <ClaimStatusBadge status={claim.status} />
      </header>

      <ViewTransition enter="fade-in" default="none">
        <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiTile label="Claim amount" value={formatCents(claim.amountCents)} />
        <KpiTile
          label="Billable time"
          value={formatMinutes(claim.billableMinutes)}
          sub={`Dwell ${formatMinutes(dwellMinutes)} · free ${formatMinutes(claim.freeTimeMinutes)}`}
        />
        <KpiTile
          label="Rate"
          value={`${formatCents(claim.ratePerHourCents)}/hr`}
          sub={`${claim.billableMinutes} min × ${formatCents(claim.ratePerHourCents)}/hr`}
        />
      </section>

      <Card>
        <CardHeader title="Evidence ledger" sub="Every number above traces to cited telemetry and contract text." />
        <dl className="grid gap-3 px-4 pb-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="muted text-xs">Arrival</dt>
            <dd className="tnum">{formatDateTime(claim.arrivalAt)} (UTC)</dd>
          </div>
          <div>
            <dt className="muted text-xs">Departure</dt>
            <dd className="tnum">{formatDateTime(claim.departureAt)} (UTC)</dd>
          </div>
          <div>
            <dt className="muted text-xs">Sources</dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {claim.evidenceSources.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </dd>
          </div>
          <div>
            <dt className="muted text-xs">Amount check</dt>
            <dd className={exact ? "" : "tnum"}>
              {claim.billableMinutes} min × {formatCents(claim.ratePerHourCents)}/hr ={" "}
              {formatCents(impliedAmountCents)}
              {exact ? "" : ` — capped to ${formatCents(claim.amountCents)}`}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="p-4">
        <h2 className="text-sm font-semibold">Contract clause</h2>
        <blockquote className="clause mt-2 px-3 py-2 text-sm">
          “{claim.clauseQuote}”
          <span className="muted"> — rate confirmation, p.{claim.clausePage}</span>
        </blockquote>
      </Card>

      {claim.status === "rejected" && claim.rejectionReason && (
        <Card className="p-4">
          <h2 className="text-sm font-semibold">Rejection reason</h2>
          <p className="mt-2 text-sm">{claim.rejectionReason}</p>
        </Card>
      )}

      <p className="muted text-xs">
        Nothing is sent from this screen. In production, an approved claim moves to
        a separate, explicitly confirmed send step.
      </p>
        </div>
      </ViewTransition>
    </div>
  );
}
