import Link from "next/link";
import { getClaims, getDashboardData, getReviewEvents } from "@/lib/data";
import { formatCents, formatMinutes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { DriverDwellChart } from "@/components/charts/DriverDwellChart";

export const metadata = { title: "Drivers — Dwell" };

export default async function DriversPage() {
  const [d, claims, events] = await Promise.all([
    getDashboardData(),
    getClaims(),
    getReviewEvents(),
  ]);

  // Drivers with dwell recorded but nothing billable yet still appear, at the bottom.
  const eventOnlyDrivers = new Map<string, number>();
  for (const e of events) {
    if (!d.byDriver.some((x) => x.name === e.driverName)) {
      eventOnlyDrivers.set(e.driverName, (eventOnlyDrivers.get(e.driverName) ?? 0) + 1);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Drivers"
        sub={`${d.byDriver.length} drivers with recorded dwell · ${d.periodLabel}`}
      />

      <Card>
        <CardHeader
          title="Total dwell by driver"
          sub="Time on site across all recorded events, before claims are filed."
        />
        <div className="px-4 pb-3">
          <DriverDwellChart data={d.byDriver} />
        </div>
        <details className="px-4 pb-4">
          <summary className="muted cursor-pointer text-xs">View as table</summary>
          <DataTable className="mt-2">
            <thead>
              <tr>
                <Th>Driver</Th>
                <Th>Events</Th>
                <Th>Total dwell</Th>
                <Th>Detected</Th>
              </tr>
            </thead>
            <tbody>
              {d.byDriver.map((x) => (
                <tr key={x.name}>
                  <Td className="font-medium">{x.name}</Td>
                  <TdNum>{x.events}</TdNum>
                  <TdNum>{formatMinutes(x.totalDwellMinutes)}</TdNum>
                  <TdNum>{formatCents(x.detectedCents)}</TdNum>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </details>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Driver rollups" />
        <DataTable minWidth="560px">
          <thead>
            <tr>
              <Th>Driver</Th>
              <Th>Events</Th>
              <Th>Avg dwell</Th>
              <Th>Detected</Th>
              <Th>Latest load</Th>
            </tr>
          </thead>
          <tbody>
            {d.byDriver.map((x) => {
              const latest = claims
                .filter((c) => c.driverName === x.name)
                .sort((a, b) => b.arrivalAt.localeCompare(a.arrivalAt))[0];
              return (
                <tr key={x.name}>
                  <Td className="font-medium">
                    <Link href={`/drivers/${encodeURIComponent(x.name)}`} className="hover:underline">
                      {x.name}
                    </Link>
                  </Td>
                  <TdNum>{x.events}</TdNum>
                  <TdNum>{formatMinutes(x.avgDwellMinutes)}</TdNum>
                  <TdNum>{formatCents(x.detectedCents)}</TdNum>
                  <Td>
                    {latest ? (
                      <Link href={`/approvals/${latest.id}`} className="hover:underline">
                        {latest.loadRef}
                      </Link>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </Td>
                </tr>
              );
            })}
            {[...eventOnlyDrivers.entries()].map(([name, count]) => (
              <tr key={name}>
                <Td className="font-medium">
                  <Link href={`/drivers/${encodeURIComponent(name)}`} className="hover:underline">
                    {name}
                  </Link>
                </Td>
                <TdNum>{count}</TdNum>
                <TdNum>—</TdNum>
                <TdNum>{formatCents(0)}</TdNum>
                <Td>
                  <Badge>No billable dwell yet</Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <p className="muted text-xs">
        Dev preview — driver attribution comes from fixture data. Analytics only;
        drivers are never contacted from this app.
      </p>
    </div>
  );
}
