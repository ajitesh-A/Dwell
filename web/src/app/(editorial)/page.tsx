import type { Metadata } from "next";
import { Hero } from "@/components/editorial/Hero";
import { Mechanism } from "@/components/editorial/Mechanism";
import { ServicesIndex } from "@/components/editorial/ServicesIndex";
import { RoutePlate } from "@/components/editorial/RoutePlate";
import { Voices } from "@/components/editorial/Voices";
import { Inquiry } from "@/components/editorial/Inquiry";
import { Reveal } from "@/components/editorial/Reveal";

export const metadata: Metadata = {
  title: "Dwell — Every stopped hour, accounted for",
  description:
    "Dwell reads the detention terms in your rate confirmations, measures every dock wait against them, and drafts broker-ready claims for a person to approve. Frontend preview on fixture data.",
};

export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <Mechanism />
      <ServicesIndex />
      <About />
      <Voices />
      <Inquiry />
      <div className="pb-24 md:pb-32" />
    </main>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-10 md:pt-32">
        <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-4">
          <p className="ed-caps text-[var(--ink-soft)]">03 — About the logistics</p>
          <p className="ed-caps text-[var(--ink-faint)]">A ledger, not a black box</p>
        </div>

        <div className="mt-14 grid gap-14 md:mt-20 md:grid-cols-[1.02fr_1fr] md:gap-20">
          <div>
            <Reveal>
              <h2 className="ed-display text-[clamp(2.2rem,4.4vw,3.6rem)]">
                The dock is where contracts <em className="text-[var(--plum)]">quietly expire</em>.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="ed-dropcap mt-9 text-[1.02rem] leading-[1.8] font-light text-[var(--ink-soft)] md:text-[1.06rem]">
                Detention is the quietest leak in trucking. A driver sits six
                hours at a dock the contract said would take two; payroll runs,
                the truck waits, and the difference is never billed — because
                chasing it costs more attention than anyone has. Across ten to
                a hundred power units, those unhonored hours become a standing
                line item of lost revenue.
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-6 text-[1.02rem] leading-[1.8] font-light text-[var(--ink-soft)] md:text-[1.06rem]">
                Dwell makes the chase routine. The pilot reads a carrier&apos;s
                rate confirmations into their detention terms, measures every
                stop against those terms, and assembles broker-ready claims
                with the evidence attached. The arithmetic is deterministic and
                the judgment stays with a person. It is a ledger — not a black
                box.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[var(--rule)] pt-6 text-[0.88rem] text-[var(--ink-soft)]">
                <div>
                  <p className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Read</p>
                  <p className="mt-2">Rate cons, into terms that cite their page.</p>
                </div>
                <div>
                  <p className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Measured</p>
                  <p className="mt-2">Time on site, from gate and ELD evidence.</p>
                </div>
                <div>
                  <p className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Computed</p>
                  <p className="mt-2">Money, by arithmetic that shows its work.</p>
                </div>
                <div>
                  <p className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Decided</p>
                  <p className="mt-2">By a person, before anything moves.</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal clip y={24} className="md:pt-4">
            <RoutePlate />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
