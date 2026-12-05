import type { ReactNode } from "react";

/** A single headline number with its label and one line of context. */
export function KpiTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className="card p-4">
      <div className="muted text-xs font-medium tracking-wide uppercase">{label}</div>
      <div className="font-display tnum mt-1 text-2xl font-semibold">{value}</div>
      {sub ? <div className="muted mt-1 text-xs">{sub}</div> : null}
    </div>
  );
}
