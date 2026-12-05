import Link from "next/link";
import { getDashboardData } from "@/lib/data";
import { formatCents, formatCentsShort, formatMinutes, formatPercent } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { KpiTile } from "@/components/ui/KpiTile";
import { PageHeader } from "@/components/ui/PageHeader";

export default async function DashboardPage() {
  const d = await getDashboardData();
  const maxDetected = Math.max(1, ...d.byBroker.map((b) => b.detectedCents));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recovery overview"
        sub={d.periodLabel}
        actions={
          <Link href="/approvals" className="btn btn-primary">
            Review Approvals →
          </Link>
        }
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile
          label="Detected"
          value={formatCentsShort(d.detectedCents)}
          sub={`${d.eventsDetected} detention events`}
        />
        <KpiTile
          label="Claimed"
          value={formatCentsShort(d.claimedCents)}
          sub="Approved, sent or paid"
        />
        <KpiTile label="Collected" value={formatCentsShort(d.collectedCents)} sub="Paid claims" />
        <KpiTile
          label="Capture rate"
          value={d.claimedCents > 0 ? formatPercent(d.captureRate) : "—"}
          sub={d.writtenOffCents > 0 ? `${formatCentsShort(d.writtenOffCents)} written off` : "Nothing written off"}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader title="By broker" />
        <DataTable>
          <thead>
            <tr>
              <Th>Broker</Th>
              <Th>Events</Th>
              <Th>Detected</Th>
              <Th>Claimed</Th>
              <Th>Collected</Th>
              <Th className="w-1/4">Share of detected</Th>
            </tr>
          </thead>
          <tbody>
            {d.byBroker.map((b) => (
              <tr key={b.name}>
                <Td className="font-medium">{b.name}</Td>
                <TdNum>{b.events}</TdNum>
                <TdNum>{formatCents(b.detectedCents)}</TdNum>
                <TdNum>{formatCents(b.claimedCents)}</TdNum>
                <TdNum>{formatCents(b.collectedCents)}</TdNum>
                <Td>
                  <div
                    className="h-2 w-full rounded-full"
                    style={{ background: "var(--surface-2)" }}
                  >
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.round((b.detectedCents / maxDetected) * 100)}%`,
                        background: "var(--accent)",
                      }}
                    />
                  </div>
                  <span className="sr-only">
                    {formatPercent(b.detectedCents / Math.max(1, d.detectedCents))} of detected
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Facilities with the most dwell" />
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
                <Td className="font-medium">{f.name}</Td>
                <TdNum>{f.events}</TdNum>
                <TdNum>{formatMinutes(f.avgDwellMinutes)}</TdNum>
                <TdNum>{formatCents(f.detectedCents)}</TdNum>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <p className="muted text-xs">
        Dev preview — all figures come from fixture data, not your operations.
        Definitions: <strong>Detected</strong> is the detention value found on
        every event; <strong>Claimed</strong> counts approved-or-later claims;
        <strong> Collected</strong> counts paid claims.
      </p>
    </div>
  );
}
