import { ViewTransition } from "react";

export default function Loading() {
  return (
    <ViewTransition exit="fade-out">
      <div className="space-y-4" aria-busy="true">
      <p className="muted text-sm" aria-live="polite">
        Loading…
      </p>
      <div className="h-7 w-56 rounded-lg" style={{ background: "var(--surface-2)" }} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="h-20 rounded-2xl" style={{ background: "var(--surface-2)" }} />
        <div className="h-20 rounded-2xl" style={{ background: "var(--surface-2)" }} />
        <div className="h-20 rounded-2xl" style={{ background: "var(--surface-2)" }} />
      </div>
      <div className="h-48 rounded-2xl" style={{ background: "var(--surface-2)" }} />
      </div>
    </ViewTransition>
  );
}
