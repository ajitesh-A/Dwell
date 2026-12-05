import Link from "next/link";
import { getDashboardData } from "@/lib/data";
import { formatCents } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export default async function BrokersPage() {
  const d = await getDashboardData();

  return (
    <div className="space-y-4">
      <PageHeader
        title="Brokers"
        sub={`${d.byBroker.length} brokers · ${d.periodLabel}`}
      />

      {d.byBroker.length === 0 ? (
        <EmptyState title="No brokers yet" hint="Brokers appear once a rate confirmation is processed." />
      ) : (
        <Card className="overflow-hidden">
          <DataTable>
            <thead>
              <tr>
                <Th>Broker</Th>
                <Th>Events</Th>
                <Th>Detected</Th>
                <Th>Claimed</Th>
                <Th>Collected</Th>
              </tr>
            </thead>
            <tbody>
              {d.byBroker.map((b) => (
                <tr key={b.name}>
                  <Td className="font-medium">
                    <Link href={`/brokers/${encodeURIComponent(b.name)}`} className="hover:underline">
                      {b.name}
                    </Link>
                  </Td>
                  <TdNum>{b.events}</TdNum>
                  <TdNum>{formatCents(b.detectedCents)}</TdNum>
                  <TdNum>{formatCents(b.claimedCents)}</TdNum>
                  <TdNum>{formatCents(b.collectedCents)}</TdNum>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </Card>
      )}

      <p className="muted text-xs">
        Detected counts every event with a claimable amount; claimed counts
        approved-or-later claims; collected counts paid claims.
      </p>
    </div>
  );
}
