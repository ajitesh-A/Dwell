import Link from "next/link";
import type { ClaimDraft } from "@/lib/types";
import { formatCents } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { DataTable, Td, TdNum, Th } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClaimStatusBadge } from "@/components/StatusBadge";

export function DecidedTable({ claims }: { claims: ClaimDraft[] }) {
  if (claims.length === 0) {
    return (
      <EmptyState title="Nothing decided yet" hint="Approved and rejected claims will appear here." />
    );
  }

  return (
    <Card className="overflow-hidden">
      <DataTable minWidth="640px">
        <thead>
          <tr>
            <Th>Load</Th>
            <Th>Broker</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
            <Th>Note</Th>
          </tr>
        </thead>
        <tbody>
          {claims.map((c) => (
            <tr key={c.id}>
              <Td className="font-medium">
                <Link href={`/approvals/${c.id}`} className="hover:underline">
                  {c.loadRef}
                </Link>
              </Td>
              <Td>{c.brokerName}</Td>
              <TdNum>{formatCents(c.amountCents)}</TdNum>
              <Td>
                <ClaimStatusBadge status={c.status} />
              </Td>
              <Td className="muted max-w-80 text-xs">{c.rejectionReason ?? "—"}</Td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </Card>
  );
}
