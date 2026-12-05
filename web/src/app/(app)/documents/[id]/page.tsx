import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRateConDocById } from "@/lib/data";
import { clockStartLabel, formatCents, formatDateTime, formatMinutes } from "@/lib/format";
import { Badge, BadgeAccent, BadgeWarning } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { KpiTile } from "@/components/ui/KpiTile";
import { DocStatusBadge } from "@/components/StatusBadge";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = await getRateConDocById(id);
  if (!doc) notFound();

  const extraction = doc.extraction;

  return (
    <div className="space-y-4">
      <Link href="/documents" className="muted text-sm hover:underline">
        ← Back to rate cons
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-2">
        <ViewTransition name={`doc-${doc.id}`} share="text-morph" default="none">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold">{doc.fileName}</h1>
            <p className="muted text-sm">
              {doc.brokerName} · uploaded {formatDateTime(doc.uploadedAt)} (UTC)
            </p>
          </div>
        </ViewTransition>
        <DocStatusBadge status={doc.status} />
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Pages" value={doc.pageCount} />
        <KpiTile label="Format" value={doc.format === "scanned" ? "Scanned" : "Digital"} />
        <KpiTile
          label="Free time"
          value={extraction?.freeTimeMinutes != null ? formatMinutes(extraction.freeTimeMinutes) : "—"}
        />
        <KpiTile
          label="Detention rate"
          value={
            extraction?.ratePerHourCents != null
              ? `${formatCents(extraction.ratePerHourCents)}/hr`
              : "—"
          }
        />
      </section>

      <Card>
        <CardHeader
          title="Detention clause extraction"
          sub="Each value must cite the quoted clause and its page before it can be used on a claim."
        />
        <div className="px-4 pb-4">
          {extraction ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <BadgeAccent>
                  Clock start: {clockStartLabel(extraction.clockStartRule)}
                </BadgeAccent>
                {!doc.hasDetentionClause && <BadgeWarning>No detention clause</BadgeWarning>}
              </div>
              {extraction.citation ? (
                <blockquote className="clause px-3 py-2 text-sm">
                  “{extraction.citation.quote}”
                  <span className="muted"> — page {extraction.citation.page}</span>
                </blockquote>
              ) : (
                <p className="muted text-sm">No citation recorded for this extraction.</p>
              )}
            </div>
          ) : (
            <p className="muted text-sm">
              {doc.status === "processing"
                ? "Extraction is still running."
                : "No extraction is available for this document."}
            </p>
          )}
        </div>
      </Card>

      {doc.issues.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-semibold">Flagged issues</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {doc.issues.map((issue) => (
              <li key={issue} className="flex gap-2">
                <span aria-hidden="true" style={{ color: "var(--warning)" }}>
                  ⚠
                </span>
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="muted text-xs">
        Extraction is a suggestion until a human confirms it; a document without a
        detention clause can never produce a claim. <Badge>Fixture document</Badge>
      </p>
    </div>
  );
}
