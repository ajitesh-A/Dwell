"use client";

import { useState, type ReactNode } from "react";

export interface BarListRow {
  label: string;
  /** Bar width 0–100, computed by the caller from the row's value. */
  pct: number;
  /** The row's formatted value, directly labeled at the right edge. */
  valueLabel: string;
  /** Optional hover/focus tooltip content. */
  tooltip?: ReactNode;
  /** Sentence for screen readers describing the row's value. */
  srText?: string;
}

/**
 * Single-series horizontal bars in one hue. Values are directly labeled, so
 * color is never the only channel; the hover tooltip adds secondary context.
 * Callers pair it with a table view for screen-reader and print parity.
 */
export function BarList({ rows, ariaLabel }: { rows: BarListRow[]; ariaLabel: string }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <ul aria-label={ariaLabel} className="space-y-0.5">
      {rows.map((row) => (
        <li
          key={row.label}
          className="relative flex items-center gap-3 py-2"
          tabIndex={0}
          onMouseEnter={() => setActive(row.label)}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(row.label)}
          onBlur={() => setActive(null)}
        >
          <span className="w-32 shrink-0 truncate text-sm" title={row.label}>
            {row.label}
          </span>
          <div
            className="h-2 min-w-0 flex-1 rounded-full"
            style={{ background: "var(--surface-2)" }}
          >
            <div
              className="h-2 rounded-r-[4px]"
              style={{ width: `${Math.max(2, Math.round(row.pct))}%`, background: "var(--accent-mark)" }}
            />
          </div>
          <span className="tnum w-24 shrink-0 text-right text-sm">{row.valueLabel}</span>
          {row.srText && <span className="sr-only">{row.srText}</span>}
          {active === row.label && row.tooltip && (
            <div
              role="tooltip"
              className="pointer-events-none absolute top-full right-0 z-10 mt-1 rounded-lg border px-2.5 py-1.5 text-xs shadow-lg"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              {row.tooltip}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
