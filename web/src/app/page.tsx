import Link from "next/link";
import { getDashboardData } from "@/lib/data";
import { formatCents, formatCentsShort, formatMinutes, formatPercent } from "@/lib/format";

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <div className="muted text-xs font-medium tracking-wide uppercase">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {sub && <div className="muted mt-1 text-xs">{sub}</div>}
    </div>
  );
}

export default async function DashboardPage() {
  const d = await getDashboardData();
  const maxDetected = Math.max(1, ...d.byBroker.map((b) => b.detectedCents));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Recovery overview</h1>
          <p className="muted text-sm">{d.periodLabel}</p>
        </div>
        <Link href="/approvals" className="btn btn-primary">
          Review approvals →
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Detected"
          value={formatCentsShort(d.detectedCents)}
          sub={`${d.eventsDetected} detention events`}
        />
        <Kpi
          label="Claimed"
          value={formatCentsShort(d.claimedCents)}
          sub="Approved, sent or paid"
        />
        <Kpi label="Collected" value={formatCentsShort(d.collectedCents)} sub="Paid claims" />
        <Kpi
          label="Capture rate"
          value={d.claimedCents > 0 ? formatPercent(d.captureRate) : "—"}
          sub={d.writtenOffCents > 0 ? `${formatCentsShort(d.writtenOffCents)} written off` : "Nothing written off"}
        />
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-4 pt-4 pb-2 text-sm font-semibold">By broker</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr>
                <th className="th">Broker</th>
                <th className="th">Events</th>
                <th className="th">Detected</th>
                <th className="th">Claimed</th>
                <th className="th">Collected</th>
                <th className="th w-1/4">Share of detected</th>
              </tr>
            </thead>
            <tbody>
              {d.byBroker.map((b) => (
                <tr key={b.name}>
                  <td className="td font-medium">{b.name}</td>
                  <td className="td">{b.events}</td>
                  <td className="td">{formatCents(b.detectedCents)}</td>
                  <td className="td">{formatCents(b.claimedCents)}</td>
                  <td className="td">{formatCents(b.collectedCents)}</td>
                  <td className="td">
                    <div className="h-2 w-full rounded-full" style={{ background: "var(--surface-2)" }}>
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${Math.round((b.detectedCents / maxDetected) * 100)}%`,
                          background: "var(--accent)",
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-4 pt-4 pb-2 text-sm font-semibold">Facilities with the most dwell</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead>
              <tr>
                <th className="th">Facility</th>
                <th className="th">Events</th>
                <th className="th">Avg dwell</th>
                <th className="th">Detected</th>
              </tr>
            </thead>
            <tbody>
              {d.byFacility.map((f) => (
                <tr key={f.name}>
                  <td className="td font-medium">{f.name}</td>
                  <td className="td">{f.events}</td>
                  <td className="td">{formatMinutes(f.avgDwellMinutes)}</td>
                  <td className="td">{formatCents(f.detectedCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="muted text-xs">
        Dev preview — all figures come from fixture data, not your operations.
        Definitions: <strong>Detected</strong> is the detention value found on
        every event; <strong>Claimed</strong> counts approved-or-later claims;
        <strong> Collected</strong> counts paid claims.
      </p>
    </div>
  );
}
