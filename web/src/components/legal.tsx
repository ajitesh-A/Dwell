import type { ReactNode } from "react";

/** Amber banner that must stay on every legal page until counsel signs off. */
export function DraftBanner() {
  return (
    <div
      role="note"
      className="rounded-lg border px-3 py-2.5 text-sm"
      style={{ borderColor: "var(--warning)", background: "var(--warning-soft)", color: "var(--warning)" }}
    >
      <strong>Draft template — not legal advice.</strong> This text is a starting
      point for counsel to review, not a binding agreement. Bracketed fields are
      placeholders. Do not accept real customers on the strength of it.
    </div>
  );
}

/** Placeholder for a fact only founders/counsel can fill in. */
export function Fill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded px-1 font-medium" style={{ background: "var(--surface-2)", borderBottom: "1px dashed var(--border-strong)" }}>
      [{children}]
    </span>
  );
}

export function LegalSection({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="scroll-mt-6" id={`s${n}`}>
      <h2 className="mt-8 text-base font-semibold">
        <span className="muted tnum mr-2">{n}.</span>
        {title}
      </h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed">{children}</div>
    </section>
  );
}
