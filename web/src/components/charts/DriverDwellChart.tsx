"use client";

import type { DriverRollup } from "@/lib/types";
import { formatCents, formatMinutes } from "@/lib/format";
import { BarList } from "./BarList";

/** Total dwell time by driver — one measure (minutes), one hue, direct labels. */
export function DriverDwellChart({ data }: { data: DriverRollup[] }) {
  const max = Math.max(1, ...data.map((d) => d.totalDwellMinutes));

  return (
    <BarList
      ariaLabel="Total dwell time by driver"
      rows={data.map((d) => ({
        label: d.name,
        pct: (d.totalDwellMinutes / max) * 100,
        valueLabel: formatMinutes(d.totalDwellMinutes),
        srText: `${d.name}: ${formatMinutes(d.totalDwellMinutes)} total dwell across ${d.events} events.`,
        tooltip: (
          <>
            <div className="font-medium">{d.name}</div>
            <div className="muted">
              {d.events} events · avg {formatMinutes(d.avgDwellMinutes)} ·{" "}
              {formatCents(d.detectedCents)} detected
            </div>
          </>
        ),
      }))}
    />
  );
}
