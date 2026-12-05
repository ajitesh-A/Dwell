export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true">
      <p className="muted text-sm" aria-live="polite">
        Loading…
      </p>
      <div className="h-7 w-48 rounded-lg" style={{ background: "var(--surface-2)" }} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl" style={{ background: "var(--surface-2)" }} />
        ))}
      </div>
      <div className="h-56 rounded-2xl" style={{ background: "var(--surface-2)" }} />
    </div>
  );
}
