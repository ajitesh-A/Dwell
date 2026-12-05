import Link from "next/link";
import { getDashboardData } from "@/lib/data";
import { formatCents, formatMinutes } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export default async function FacilitiesPage() {
  const d = await getDashboardData();

  return (
    <div className="space-y-4">
      <PageHeader
        title="Facilities"
        sub={`${d.byFacility.length} facilities · ${d.periodLabel}`}
      />

      {d.byFacility.length === 0 ? (
        <EmptyState
          title="No facilities yet"
          hint="Facilities appear once ELD evidence shows a driver on site."
        />
      ) : (
        <Card className="overflow-hidden">
          <DataTable minWidth="520px">
            <thead>
              <tr>
                <Th>Facility</Th>
                <Th>Events</Th>
                <Th>Avg dwell</Th>
                <Th>Detected</Th>
              </tr>
            </thead>
            <tbody>
              {d.byFacility.map((f) => (
                <tr key={f.name}>
                  <Td className="font-medium">
                    <Link href={`/facilities/${encodeURIComponent(f.name)}`} className="hover:underline">
                      {f.name}
                    </Link>
                  </Td>
                  <TdNum>{f.events}</TdNum>
                  <TdNum>{formatMinutes(f.avgDwellMinutes)}</TdNum>
                  <TdNum>{formatCents(f.detectedCents)}</TdNum>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </Card>
      )}

      <p className="muted text-xs">
        Dwell is arrival to departure from ELD and geofence evidence, not
        appointment times.
      </p>
    </div>
  );
}
