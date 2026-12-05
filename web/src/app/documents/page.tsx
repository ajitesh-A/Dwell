import { getRateConDocs } from "@/lib/data";
import { clockStartLabel, formatCents, formatDate, formatMinutes } from "@/lib/format";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  extracted: { label: "Extracted", cls: "badge-success" },
  processing: { label: "Processing", cls: "" },
  needs_review: { label: "Needs review", cls: "badge-warning" },
  failed: { label: "Failed", cls: "badge-danger" },
};

export default async function DocumentsPage() {
  const docs = await getRateConDocs();
  const withClause = docs.filter((d) => d.hasDetentionClause).length;
  const flagged = docs.filter((d) => d.issues.length > 0).length;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Rate confirmations</h1>
          <p className="muted text-sm">
            {docs.length} documents · {withClause} with a detention clause · {flagged} flagged
            for review
          </p>
        </div>
        <span className="badge badge-warning">Dev preview · fixture data</span>
      </header>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className="th">Document</th>
                <th className="th">Broker</th>
                <th className="th">Uploaded</th>
                <th className="th">Format</th>
                <th className="th">Status</th>
                <th className="th">Extraction</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => {
                const b = STATUS_BADGE[d.status] ?? { label: d.status, cls: "" };
                return (
                  <tr key={d.id}>
                    <td className="td font-medium">
                      {d.fileName}
                      <div className="muted text-xs">{d.pageCount} pages</div>
                    </td>
                    <td className="td">{d.brokerName}</td>
                    <td className="td">{formatDate(d.uploadedAt)}</td>
                    <td className="td">
                      <span className={`badge ${d.format === "scanned" ? "badge-warning" : ""}`}>
                        {d.format}
                      </span>
                    </td>
                    <td className="td">
                      <span className={`badge ${b.cls}`}>{b.label}</span>
                      {!d.hasDetentionClause && d.status !== "processing" && d.status !== "failed" && (
                        <div className="mt-1">
                          <span className="badge badge-warning">No detention clause</span>
                        </div>
                      )}
                    </td>
                    <td className="td">
                      {d.extraction ? (
                        <div className="flex flex-wrap gap-1.5">
                          <span className="badge badge-accent">
                            Free {formatMinutes(d.extraction.freeTimeMinutes ?? 0)}
                          </span>
                          <span className="badge badge-accent">
                            {d.extraction.ratePerHourCents != null
                              ? `${formatCents(d.extraction.ratePerHourCents)}/hr`
                              : "Rate —"}
                          </span>
                          <span className="badge">
                            {clockStartLabel(d.extraction.clockStartRule)}
                          </span>
                        </div>
                      ) : (
                        <span className="muted text-xs">—</span>
                      )}
                      {d.issues.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {d.issues.map((i) => (
                            <li key={i} className="text-xs" style={{ color: "var(--warning)" }}>
                              ⚠ {i}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="muted text-xs">
        Every extracted value must cite a quote and page before it can be used on a
        claim; documents without a detention clause are flagged so nobody wastes time
        chasing loads that cannot earn detention.
      </p>
    </div>
  );
}
