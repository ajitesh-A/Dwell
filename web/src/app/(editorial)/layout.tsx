import Link from "next/link";
import { SmoothScroll } from "@/components/editorial/SmoothScroll";

/**
 * Editorial chrome for the landing surface only — a magazine masthead and a
 * colophon. The (app) route group keeps the product sidebar.
 */
export default function EditorialLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="ed min-h-dvh">
      <SmoothScroll>
        <header className="absolute inset-x-0 top-0 z-40">
          <div className="mx-auto flex max-w-7xl items-baseline justify-between px-6 py-5 md:px-10 md:py-7">
            <Link href="/" className="ed-mark text-2xl text-[var(--ink)] no-underline md:text-3xl" aria-label="Dwell — home">
              Dwell<span className="text-[var(--plum)]">.</span>
            </Link>
            <nav aria-label="Sections" className="hidden items-baseline gap-8 sm:flex">
              <a className="ed-caps ed-link text-[var(--ink-soft)]" href="#mechanism">How it works</a>
              <a className="ed-caps ed-link text-[var(--ink-soft)]" href="#services">Services</a>
              <a className="ed-caps ed-link text-[var(--ink-soft)]" href="#about">About</a>
            </nav>
            <div className="flex items-baseline gap-5">
              <a className="ed-caps ed-link inline text-[var(--ink-soft)] sm:hidden" href="#inquiry">Pilot</a>
              <Link href="/dashboard" className="ed-caps ed-link font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]">
                Open dashboard
              </Link>
            </div>
          </div>
        </header>
        {children}
        <EdFooter />
      </SmoothScroll>
    </div>
  );
}

function EdFooter() {
  return (
    <footer className="bg-[var(--ink)] text-[var(--paper)]">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="ed-mark text-[clamp(3rem,8vw,6.5rem)] leading-none">
              Dwell<span className="text-[#b4a7af]">.</span>
            </p>
            <p className="mt-6 max-w-md text-lg font-light text-[rgba(251,249,246,0.72)]">
              Every stopped hour, accounted for — measured against the
              contract, drafted for a person, sent by a person.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 md:gap-20">
            <div>
              <p className="ed-caps text-[rgba(251,249,246,0.6)]">Product</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/dashboard">Dashboard</Link></li>
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/approvals">Approvals</Link></li>
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/drivers">Drivers</Link></li>
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/documents">Rate cons</Link></li>
              </ul>
            </div>
            <div>
              <p className="ed-caps text-[rgba(251,249,246,0.6)]">Company</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/legal/terms">Terms</Link></li>
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/legal/privacy">Privacy</Link></li>
                <li><Link className="ed-link text-[rgba(251,249,246,0.85)]" href="/signup">Accounts</Link></li>
              </ul>
            </div>
          </nav>
        </div>
        <hr className="my-10 border-0 border-t border-[rgba(251,249,246,0.16)]" />
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="ed-caps text-[rgba(251,249,246,0.6)]">© 2026 Dwell · Dev preview — fixture data only</p>
          <p className="ed-caps text-[rgba(251,249,246,0.6)]">Set in Bodoni Moda &amp; Spectral · Printed on digital paper</p>
        </div>
      </div>
    </footer>
  );
}
