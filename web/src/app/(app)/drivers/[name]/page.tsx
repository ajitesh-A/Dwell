import Link from "next/link";
import { notFound } from "next/navigation";
import { getClaims, getDashboardData, getReviewEvents } from "@/lib/data";
import { decodeSegment } from "@/lib/segments";
import { formatCents, formatDateTime, formatMinutes } from "@/lib/format";
import { BadgeWarning } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { KpiTile } from "@/components/ui/KpiTile";
import { PageHeader } from "@/components/ui/PageHeader";
import { ClaimStatusBadge } from "@/components/StatusBadge";

export const metadata = { title: "Driver — Dwell" };

export default async function DriverDetailPage({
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

  const driver = dashboard.byDriver.find((x) => x.name === name);
  if (!driver) notFound();

  const driverClaims = claims
    .filter((c) => c.driverName === name)
    .sort((a, b) => b.arrivalAt.localeCompare(a.arrivalAt));
  const driverEvents = events.filter((e) => e.driverName === name);

  return (
    <div className="space-y-4">
      <Link href="/drivers" className="muted text-sm hover:underline">
        ← Back to drivers
      </Link>

      <PageHeader title={name} sub={`${driver.events} events · ${dashboard.periodLabel}`} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Events" value={driver.events} />
        <KpiTile label="Total dwell" value={formatMinutes(driver.totalDwellMinutes)} />
        <KpiTile label="Average dwell" value={formatMinutes(driver.avgDwellMinutes)} />
        <KpiTile label="Detected" value={formatCents(driver.detectedCents)} />
      </section>

      <Card className="overflow-hidden">
        <CardHeader title="Claims on this driver's loads" />
        <DataTable minWidth="640px">
          <thead>
            <tr>
              <Th>Load</Th>
              <Th>Broker</Th>
              <Th>Arrived</Th>
              <Th>Dwell</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {driverClaims.map((c) => (
              <tr key={c.id}>
                <Td className="font-medium">
                  <Link href={`/approvals/${c.id}`} className="hover:underline">
                    {c.loadRef}
                  </Link>
                </Td>
                <Td>{c.brokerName}</Td>
                <TdNum>{formatDateTime(c.arrivalAt)}</TdNum>
                <TdNum>{formatMinutes(c.billableMinutes + c.freeTimeMinutes)}</TdNum>
                <TdNum>{formatCents(c.amountCents)}</TdNum>
                <Td>
                  <ClaimStatusBadge status={c.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      {driverEvents.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-semibold">Stops needing attention</h2>
          <ul className="mt-2 space-y-2">
            {driverEvents.map((e) => (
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
    </div>
  );
}
