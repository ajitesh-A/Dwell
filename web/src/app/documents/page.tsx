import { ViewTransition } from "react";
import Link from "next/link";
import { getRateConDocs } from "@/lib/data";
import { clockStartLabel, formatCents, formatDate, formatMinutes } from "@/lib/format";
import { Badge, BadgeAccent, BadgeWarning } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable, Td, Th } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { DocStatusBadge } from "@/components/StatusBadge";

export default async function DocumentsPage() {
  const docs = await getRateConDocs();
  const withClause = docs.filter((d) => d.hasDetentionClause).length;
  const flagged = docs.filter((d) => d.issues.length > 0).length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Rate confirmations"
        sub={`${docs.length} documents · ${withClause} with a detention clause · ${flagged} flagged for review`}
        actions={<BadgeWarning>Dev preview · fixture data</BadgeWarning>}
      />

      <Card className="overflow-hidden">
        <DataTable minWidth="760px">
          <thead>
            <tr>
              <Th>Document</Th>
              <Th>Broker</Th>
              <Th>Uploaded</Th>
              <Th>Format</Th>
              <Th>Status</Th>
              <Th>Extraction</Th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id}>
                <Td className="font-medium">
                  <ViewTransition name={`doc-${d.id}`} share="text-morph" default="none">
                    <Link href={`/documents/${d.id}`} className="hover:underline">
                      {d.fileName}
                    </Link>
                  </ViewTransition>
                  <div className="muted text-xs">{d.pageCount} pages</div>
                </Td>
                <Td>{d.brokerName}</Td>
                <Td>{formatDate(d.uploadedAt)}</Td>
                <Td>
                  {d.format === "scanned" ? (
                    <BadgeWarning>Scanned</BadgeWarning>
                  ) : (
                    <Badge>Digital</Badge>
                  )}
                </Td>
                <Td>
                  <DocStatusBadge status={d.status} />
                  {!d.hasDetentionClause && d.status !== "processing" && d.status !== "failed" && (
                    <div className="mt-1">
                      <BadgeWarning>No detention clause</BadgeWarning>
                    </div>
                  )}
                </Td>
                <Td>
                  {d.extraction ? (
                    <div className="flex flex-wrap gap-1.5">
                      <BadgeAccent>Free {formatMinutes(d.extraction.freeTimeMinutes ?? 0)}</BadgeAccent>
                      <BadgeAccent>
                        {d.extraction.ratePerHourCents != null
                          ? `${formatCents(d.extraction.ratePerHourCents)}/hr`
                          : "Rate —"}
                      </BadgeAccent>
                      <Badge>{clockStartLabel(d.extraction.clockStartRule)}</Badge>
                    </div>
                  ) : (
                    <span className="muted text-xs">—</span>
                  )}
                  {d.issues.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {d.issues.map((i) => (
                        <li key={i} className="text-xs" style={{ color: "var(--warning)" }}>
                          <span aria-hidden="true">⚠</span> {i}
                        </li>
                      ))}
                    </ul>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <p className="muted text-xs">
        Every extracted value must cite a quote and page before it can be used on a
        claim; documents without a detention clause are flagged so nobody wastes time
        chasing loads that cannot earn detention.
      </p>
    </div>
  );
}
