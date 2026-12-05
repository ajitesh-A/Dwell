import Link from "next/link";

/** Site footer: legal pages and the preview-honesty note. */
export function Footer() {
  return (
    <footer className="mt-12 border-t py-6 text-sm" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Prerendered pages can't read the clock; bump this at year end. */}
        <span className="muted text-xs">© 2026 Dwell</span>
        <Link href="/legal/terms" className="ulink">
          Terms Of Service
        </Link>
        <Link href="/legal/privacy" className="ulink">
          Privacy Policy
        </Link>
        <span className="badge badge-warning">Dev preview · fixture data</span>
      </div>
      <p className="muted mt-3 max-w-2xl text-xs leading-relaxed">
        Nothing on this app is sent to anyone. Claims move only when a human
        approves them, and sending is a separate confirmed step.
      </p>
    </footer>
  );
}
