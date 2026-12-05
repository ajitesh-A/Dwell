"use client";

import type { BrokerRollup } from "@/lib/types";
import { formatCents } from "@/lib/format";
import { BarList } from "./BarList";

/** Detected detention value by broker — one measure, one hue, direct labels. */
export function BrokerBarChart({ data }: { data: BrokerRollup[] }) {
  const max = Math.max(1, ...data.map((b) => b.detectedCents));

  return (
    <BarList
      ariaLabel="Detected detention value by broker"
      rows={data.map((b) => ({
        label: b.name,
        pct: (b.detectedCents / max) * 100,
        valueLabel: formatCents(b.detectedCents),
        srText: `${b.name}: ${formatCents(b.detectedCents)} detected across ${b.events} events.`,
        tooltip: (
          <>
            <div className="font-medium">{b.name}</div>
            <div className="muted">
              {b.events} events · {formatCents(b.claimedCents)} claimed ·{" "}
              {formatCents(b.collectedCents)} collected
            </div>
          </>
        ),
      }))}
    />
  );
}
