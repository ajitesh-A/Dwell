"use client";

import { useState } from "react";
import type { BrokerRollup } from "@/lib/types";
import { formatCents } from "@/lib/format";

/**
 * Single-series horizontal bars: one measure (detected cents) in one hue.
 * Values are directly labeled, so color is never the only channel; the hover
 * tooltip adds secondary context, and the dashboard carries a table view.
 */
export function BrokerBarChart({ data }: { data: BrokerRollup[] }) {
  const max = Math.max(1, ...data.map((b) => b.detectedCents));
  const [hover, setHover] = useState<string | null>(null);

  return (
    <ul aria-label="Detected detention value by broker" className="space-y-0.5">
      {data.map((b) => {
        const pct = Math.max(2, Math.round((b.detectedCents / max) * 100));
        return (
          <li
            key={b.name}
            className="relative flex items-center gap-3 py-2"
            tabIndex={0}
            onMouseEnter={() => setHover(b.name)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(b.name)}
            onBlur={() => setHover(null)}
          >
            <span className="w-32 shrink-0 truncate text-sm" title={b.name}>
              {b.name}
            </span>
            <div
              className="h-2 min-w-0 flex-1 rounded-full"
              style={{ background: "var(--surface-2)" }}
            >
              <div
                className="h-2 rounded-r-[4px]"
                style={{ width: `${pct}%`, background: "var(--accent)" }}
              />
            </div>
            <span className="tnum w-24 shrink-0 text-right text-sm">
              {formatCents(b.detectedCents)}
            </span>
            <span className="sr-only">
              {b.name}: {formatCents(b.detectedCents)} detected across {b.events} events.
            </span>
            {hover === b.name && (
              <div
                role="tooltip"
                className="pointer-events-none absolute top-full right-0 z-10 mt-1 rounded-lg border px-2.5 py-1.5 text-xs shadow-lg"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <div className="font-medium">{b.name}</div>
                <div className="muted">
                  {b.events} events · {formatCents(b.claimedCents)} claimed ·{" "}
                  {formatCents(b.collectedCents)} collected
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
