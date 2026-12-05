import Link from "next/link";
import { getClaims, getDashboardData } from "@/lib/data";
import { formatCents, formatMinutes } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import { ClaimStatusBadge } from "@/components/StatusBadge";

const FEATURES = [
  {
    title: "Reads the contract",
    body: "Rate confirmations are parsed into detention terms — free time, clock start, caps — and every value cites the quoted clause and page. No clause, no claim.",
  },
  {
    title: "Watches the clock",
    body: "Geofence crossings and ELD daily logs turn every stop into dwell evidence, so the billable window is measured, not remembered.",
  },
  {
    title: "Math you can audit",
    body: "A deterministic engine computes free time, caps and rounding. The AI never touches the money — missing evidence means review, never invention.",
  },
  {
    title: "A human sends it",
    body: "Claims wait in an approval queue with their full evidence ledger. Nothing leaves the building until a person approves, and sending is its own confirmed step.",
  },
] as const;

const STEPS = [
  { title: "Upload the rate confirmation", body: "Detention terms are extracted with citations for review." },
  { title: "Dwell is detected", body: "ELD and geofence evidence measure time on site against free time." },
  { title: "A claim is drafted", body: "The engine computes the billable amount and assembles broker-ready text." },
  { title: "You approve it", body: "Review the evidence, approve or reject — only approval unlocks sending." },
] as const;

export default async function HomePage() {
  const [d, claims] = await Promise.all([getDashboardData(), getClaims()]);
  const sample = claims[0];

  return (
    <div className="space-y-16 pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border px-6 py-12 md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-center md:gap-10 md:px-10 md:py-16"
        style={{ borderColor: "var(--border)", background: "radial-gradient(120% 90% at 85% 0%, var(--brand-blush) 0%, var(--surface) 55%)" }}
      >
        <div className="max-w-xl">
          <p className="rise badge badge-warning">Pilot preview · sample data</p>
          <h1 className="rise rise-2 mt-4 text-4xl font-bold text-balance md:text-5xl">
            Turn driver dwell into recovered revenue.
          </h1>
          <p className="rise rise-3 mt-4 max-w-xl text-lg text-pretty" style={{ color: "var(--muted)" }}>
            Dwell reads your rate confirmations, measures time on site against the
            contract, and drafts broker-ready detention claims — nothing is sent
            until a human approves it.
          </p>
          <div className="rise rise-4 mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard" className="btn btn-primary px-5 py-2.5">
              Open Dashboard
            </Link>
            <Link href="/signin" className="btn px-5 py-2.5 ulink">
              Sign In
            </Link>
          </div>
        </div>

        {sample && (
          <div className="rise rise-5 mt-10 w-full md:mt-0">
            <Link href={`/approvals/${sample.id}`} className="card lift block p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-semibold">{sample.loadRef}</span>
                <ClaimStatusBadge status={sample.status} />
              </div>
              <div className="muted mt-1 text-sm">{sample.facility}</div>
              <div className="font-display tnum mt-3 text-3xl font-bold">
                {formatCents(sample.amountCents)}
              </div>
              <div className="muted mt-1 text-xs">
                {formatMinutes(sample.billableMinutes)} billable ·{" "}
                {formatCents(sample.ratePerHourCents)}/hr
              </div>
              <blockquote className="clause mt-3 px-3 py-2 text-xs leading-snug">
                “{sample.clauseQuote}”
                <span className="muted"> — p.{sample.clausePage}</span>
              </blockquote>
            </Link>
          </div>
        )}
      </section>

      {/* Stats — sample pilot figures from the fixture period */}
      <section aria-label="Sample pilot figures">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="card rise p-5">
            <div className="font-display text-3xl font-bold">
              <CountUp value={d.eventsDetected} />
            </div>
            <div className="muted mt-1 text-sm">detention events found</div>
          </div>
          <div className="card rise rise-2 p-5">
            <div className="font-display text-3xl font-bold">
              <CountUp value={d.detectedCents / 100} kind="dollarsWhole" />
            </div>
            <div className="muted mt-1 text-sm">detected across those events</div>
          </div>
          <div className="card rise rise-3 p-5">
            <div className="font-display text-3xl font-bold">
              <CountUp value={d.captureRate} kind="percent" />
            </div>
            <div className="muted mt-1 text-sm">of claimed value collected</div>
          </div>
        </div>
        <p className="muted mt-2 text-xs">
          Figures above are fixture sample data for the {d.periodLabel.toLowerCase()}.
        </p>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-2xl font-bold">Why claims get paid</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <article key={f.title} className="card lift p-5">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="muted mt-2 text-sm leading-relaxed">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card p-5">
              <div
                className="font-display flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ background: "var(--brand-plum)" }}
              >
                {i + 1}
              </div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="muted mt-1.5 text-sm leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Closing band */}
      <section
        className="rounded-2xl border px-6 py-10 text-center md:px-10"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
      >
        <h2 className="text-2xl font-bold text-balance">
          Built for carriers running 10–100 power units.
        </h2>
        <p className="muted mx-auto mt-3 max-w-xl text-pretty">
          Detention is real money leaking a few hundred dollars at a time. See
          what the recovery dashboard surfaces on sample data, then wire in your
          operations when the backend lands.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="btn btn-primary px-5 py-2.5">
            Explore The Dashboard
          </Link>
          <Link href="/signup" className="btn px-5 py-2.5">
            Create An Account
          </Link>
        </div>
      </section>
    </div>
  );
}

export const metadata = { title: "Dwell — Detention Recovery For Small Carriers" };
