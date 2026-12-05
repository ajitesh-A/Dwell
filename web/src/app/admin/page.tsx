import { getOrgInfo, getOrgMembers } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { Badge, BadgeAccent, BadgeDanger, BadgeSuccess, BadgeWarning } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, Td, Th } from "@/components/ui/DataTable";
import { KpiTile } from "@/components/ui/KpiTile";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata = { title: "Admin — Dwell" };

function RoleBadge({ role }: { role: string }) {
  const label = role[0].toUpperCase() + role.slice(1);
  return role === "owner" ? <BadgeAccent>{label}</BadgeAccent> : <Badge>{label}</Badge>;
}

export default async function AdminPage() {
  const [org, members] = await Promise.all([getOrgInfo(), getOrgMembers()]);

  return (
    <div className="space-y-6">
      <PageHeader title="Admin" sub={`${org.name} · ${org.plan} plan`} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiTile label="Plan" value={org.plan} sub="Pilot terms until the backend lands" />
        <KpiTile label="Power units" value={org.powerUnits} sub="10–100 segment" />
        <KpiTile label="Members" value={members.filter((m) => m.status === "active").length} sub={`${members.length} total`} />
      </section>

      <Card className="overflow-hidden">
        <CardHeader
          title="Members"
          sub="Roles follow the principle of least privilege: only owners and dispatchers can approve claims."
          action={
            <button className="btn" disabled title="Invites arrive with the backend accounts system">
              Invite Member
            </button>
          }
        />
        <DataTable minWidth="600px">
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Last Active</Th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <Td className="font-medium">{m.name}</Td>
                <Td className="max-w-64 truncate">{m.email}</Td>
                <Td>
                  <RoleBadge role={m.role} />
                </Td>
                <Td>
                  {m.status === "active" && <BadgeSuccess>Active</BadgeSuccess>}
                  {m.status === "invited" && <BadgeWarning>Invited</BadgeWarning>}
                  {m.status === "disabled" && <BadgeDanger>Disabled</BadgeDanger>}
                </Td>
                <Td className="tnum">
                  {m.lastActiveAt ? formatDateTime(m.lastActiveAt) : <span className="muted">—</span>}
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <Card className="p-4">
        <h2 className="text-sm font-semibold">Roles</h2>
        <dl className="mt-2 space-y-1.5 text-sm">
          <div className="flex gap-2">
            <dt className="font-medium">Owner</dt>
            <dd className="muted">Full access, billing, member management.</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-medium">Dispatcher</dt>
            <dd className="muted">Upload rate cons, review and approve claims.</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-medium">Viewer</dt>
            <dd className="muted">Read-only visibility of the dashboard and queue.</dd>
          </div>
        </dl>
      </Card>

      <p className="muted text-xs">
        Dev preview — accounts, invites and sign-in arrive with the backend
        accounts system. These screens define the shapes that system will fill.
      </p>
    </div>
  );
}
