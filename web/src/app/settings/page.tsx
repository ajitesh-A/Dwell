import { getRateConDocs } from "@/lib/data";

const INTEGRATIONS = [
  {
    name: "Samsara (ELD evidence)",
    detail: "Geofence arrival/departure + daily logs power detention math.",
    status: "Backend handoff",
  },
  {
    name: "Claude (rate-con extraction)",
    detail: "Extracts detention terms with quote + page citations.",
    status: "Backend handoff",
  },
  {
    name: "Resend (email)",
    detail: "Outbound claim packets and inbound broker replies.",
    status: "Backend handoff",
  },
  {
    name: "Postgres (data + auth)",
    detail: "Tenant-isolated storage; the backend owns the schema.",
    status: "Backend handoff",
  },
];

export default async function SettingsPage() {
  const docs = await getRateConDocs();
  const brokers = [...new Set(docs.map((d) => d.brokerName))].sort();

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Settings</h1>
          <p className="muted text-sm">Read-only preview until the backend lands.</p>
        </div>
        <span className="badge badge-warning">Dev preview · fixture data</span>
      </header>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">Organization</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="muted">Carrier name</span>
            <input className="input mt-1" value="Demo Carrier LLC" disabled />
          </label>
          <label className="block text-sm">
            <span className="muted">Power units</span>
            <input className="input mt-1" value="35" disabled />
          </label>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">Brokers on file</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {brokers.map((b) => (
            <span key={b} className="badge badge-accent">
              {b}
            </span>
          ))}
        </div>
        <p className="muted mt-3 text-xs">
          Broker display names come from rate confirmations. Contact details and
          per-broker claim tone are managed once the backend stores them.
        </p>
      </section>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">Integrations</h2>
        <ul className="mt-3 divide-y" style={{ borderColor: "var(--border)" }}>
          {INTEGRATIONS.map((i) => (
            <li key={i.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <div className="text-sm font-medium">{i.name}</div>
                <div className="muted text-xs">{i.detail}</div>
              </div>
              <span className="badge badge-warning">{i.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
