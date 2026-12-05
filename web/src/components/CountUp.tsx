"use client";

import { useEffect, useRef, useState } from "react";
import { formatCentsShort, formatPercent } from "@/lib/format";

type FormatKind = "plain" | "dollarsWhole" | "percent";

const FORMATTERS: Record<FormatKind, (n: number) => string> = {
  plain: (n) => String(n),
  dollarsWhole: (n) => formatCentsShort(n * 100),
  percent: (n) => formatPercent(n),
};

/**
 * Counts a number up once on mount (~900ms), then holds the final value.
 * Server renders the final value directly, so hydration is safe and the
 * number is still visible with JS disabled. Honors prefers-reduced-motion.
 * Takes a format *kind* (not a function) so it can live in a server tree.
 */
export function CountUp({
  value,
  kind = "plain",
  duration = 900,
}: {
  value: number;
  kind?: FormatKind;
  duration?: number;
}) {
  const format = FORMATTERS[kind];
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (value === 0) return;

    // Percent values arrive as fractions (0.34); count in hundredths so the
    // animation lands on the exact value instead of rounding to 0 or 1.
    const precision = kind === "percent" ? 100 : 1;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * precision * eased) / precision);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className="tnum">{format(display)}</span>;
}
