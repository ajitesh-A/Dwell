"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const VOICES = [
  {
    quote: "We stopped leaving two hours of payroll at every dock.",
    role: "Dispatch lead",
    fleet: "32 power units",
  },
  {
    quote: "The claim shows its math before I approve it. That's the whole product for me.",
    role: "Owner-operator",
    fleet: "14 power units",
  },
  {
    quote: "Detention invoices leave the same day they're drafted now.",
    role: "Back office",
    fleet: "48 power units",
  },
];

export function Voices() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".voice", {
        opacity: 0,
        y: 44,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 72%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="voices" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-10 md:pt-32">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-4">
          <p className="ed-caps text-[var(--ink-soft)]">04 — Voices</p>
          <p className="ed-caps text-[var(--plum)]">Sample voices — not customer testimonials</p>
        </div>

        <div className="grid gap-x-10 gap-y-14 pt-14 md:grid-cols-3 md:pt-20">
          {VOICES.map((v, i) => (
            <figure key={v.quote} className="voice md:border-l md:border-[var(--rule)] md:pl-8 md:first:border-l-0 md:first:pl-0">
              <span className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Voice {String(i + 1).padStart(2, "0")}</span>
              <blockquote className="ed-display mt-5 text-[clamp(1.45rem,2.3vw,1.9rem)] leading-[1.28] italic">
                “{v.quote}”
              </blockquote>
              <figcaption className="mt-7 flex items-baseline justify-between border-t border-[var(--rule)] pt-4">
                <span className="ed-caps text-[var(--ink-soft)]">{v.role}</span>
                <span className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">{v.fleet}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-12 max-w-[64ch] text-[0.86rem] leading-relaxed italic text-[var(--ink-soft)] md:mt-16">
          These are illustrative voices written for the pilot design — not
          quotes from real customers. Customer results will be published, with
          consent, only when the pilot produces them.
        </p>
      </div>
    </section>
  );
}
