import Link from "next/link";
import { notFound } from "next/navigation";
import { getClaims, getDashboardData, getReviewEvents } from "@/lib/data";
import { formatCents, formatDateTime, formatMinutes } from "@/lib/format";
import { BadgeWarning } from "@/components/ui/Badge";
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

export default async function FacilityDetailPage({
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

  const facility = dashboard.byFacility.find((f) => f.name === name);
  if (!facility) notFound();

  const facilityClaims = claims
    .filter((c) => c.facility === name)
    .sort((a, b) => b.arrivalAt.localeCompare(a.arrivalAt));
  const facilityEvents = events.filter((e) => e.facility === name);

  return (
    <div className="space-y-4">
      <Link href="/facilities" className="muted text-sm hover:underline">
        ← Back to facilities
      </Link>

      <PageHeader title={name} sub={`${facility.events} events · ${dashboard.periodLabel}`} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiTile label="Events" value={facility.events} />
        <KpiTile label="Average dwell" value={formatMinutes(facility.avgDwellMinutes)} />
        <KpiTile label="Detected" value={formatCents(facility.detectedCents)} />
      </section>

      <Card className="overflow-hidden">
        <CardHeader title="Claims at this facility" />
        <DataTable minWidth="640px">
          <thead>
            <tr>
              <Th>Load</Th>
              <Th>Broker</Th>
              <Th>Arrived</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {facilityClaims.map((c) => (
              <tr key={c.id}>
                <Td className="font-medium">
                  <Link href={`/approvals/${c.id}`} className="hover:underline">
                    {c.loadRef}
                  </Link>
                </Td>
                <Td>{c.brokerName}</Td>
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

      {facilityEvents.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-semibold">Stops needing attention</h2>
          <ul className="mt-2 space-y-2">
            {facilityEvents.map((e) => (
              <li key={e.id} className="text-sm">
                <span className="font-medium">{e.loadRef}</span>{" "}
                <span className="muted">· {e.brokerName}</span>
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
    </div>
  );
}
