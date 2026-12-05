import Link from "next/link";
import { notFound } from "next/navigation";
import { getClaims, getDashboardData, getReviewEvents } from "@/lib/data";
import { formatCents, formatDateTime } from "@/lib/format";
import { Badge, BadgeWarning } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { KpiTile } from "@/components/ui/KpiTile";
import { PageHeader } from "@/components/ui/PageHeader";
import { ClaimStatusBadge } from "@/components/StatusBadge";

function decodeSegment(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export default async function BrokerDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const name = decodeSegment((await params).name);
  const [dashboard, claims, events] = await Promise.all([
    getDashboardData(),
    getClaims(),
    getReviewEvents(),
  ]);

  const broker = dashboard.byBroker.find((b) => b.name === name);
  if (!broker) notFound();

  const brokerClaims = claims
    .filter((c) => c.brokerName === name)
    .sort((a, b) => b.arrivalAt.localeCompare(a.arrivalAt));
  const brokerEvents = events.filter((e) => e.brokerName === name);

  return (
    <div className="space-y-4">
      <Link href="/brokers" className="muted text-sm hover:underline">
        ← Back to brokers
      </Link>

      <PageHeader title={name} sub={`${broker.events} events · ${dashboard.periodLabel}`} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Events" value={broker.events} />
        <KpiTile label="Detected" value={formatCents(broker.detectedCents)} />
        <KpiTile label="Claimed" value={formatCents(broker.claimedCents)} />
        <KpiTile label="Collected" value={formatCents(broker.collectedCents)} />
      </section>

      <Card className="overflow-hidden">
        <CardHeader title="Claims" />
        <DataTable minWidth="640px">
          <thead>
            <tr>
              <Th>Load</Th>
              <Th>Facility</Th>
              <Th>Arrived</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {brokerClaims.map((c) => (
              <tr key={c.id}>
                <Td className="font-medium">
                  <Link href={`/approvals/${c.id}`} className="hover:underline">
                    {c.loadRef}
                  </Link>
                </Td>
                <Td className="max-w-60 truncate">{c.facility}</Td>
                <TdNum>{formatDateTime(c.arrivalAt)}</TdNum>
                <TdNum>{formatCents(c.amountCents)}</TdNum>
                <Td>
                  <ClaimStatusBadge status={c.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      {brokerEvents.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-semibold">Stops needing attention</h2>
          <ul className="mt-2 space-y-2">
            {brokerEvents.map((e) => (
              <li key={e.id} className="text-sm">
                <span className="font-medium">{e.loadRef}</span>{" "}
                <span className="muted">· {e.facility}</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {e.reviewReasons.map((r) => (
                    <BadgeWarning key={r}>{r}</BadgeWarning>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap gap-1.5">
        <Badge>Broker tone and contact details arrive with the backend</Badge>
      </div>
    </div>
  );
}
