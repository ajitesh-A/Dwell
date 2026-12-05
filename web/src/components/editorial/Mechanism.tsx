"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const STATEMENTS = [
  {
    n: "01",
    title: "It reads the contract.",
    body: "Every rate confirmation is parsed into the terms that govern a wait — free time, when the clock starts, the hourly rate, the cap. Each extracted value keeps a pointer to the clause and the page it came from. No clause, no claim.",
  },
  {
    n: "02",
    title: "It watches the clock.",
    body: "Gate-in and gate-out timestamps, cross-checked against ELD logs, establish time on site. The billable window is measured — not remembered, not estimated.",
  },
  {
    n: "03",
    title: "It computes, never invents.",
    body: "The money is arithmetic: measured hours minus free time, times the contract's rate, rounded by the contract's own rule. The model reads and drafts; a deterministic engine does every calculation. Missing evidence routes to review instead of being filled in.",
  },
  {
    n: "04",
    title: "A person sends it.",
    body: "Drafts wait in an approval queue with their full evidence ledger attached. Approval is a decision a person makes; sending is a separate, confirmed step. Dwell never contacts a broker on its own.",
  },
];

export function Mechanism() {
  const root = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    for (const el of root.current?.querySelectorAll<HTMLElement>(".mech-count") ?? []) {
      el.textContent = "0";
    }
    const ctx = gsap.context(() => {
      gsap.from(".mech-item", {
        opacity: 0,
        y: 56,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".mech-grid", start: "top 75%" },
      });
      gsap.from(".mech-rule", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.2,
        ease: "power3.inOut",
        stagger: 0.1,
        scrollTrigger: { trigger: ".mech-grid", start: "top 75%" },
      });

      // Pinned ledger band — figures count up while the section holds.
      const counters = gsap.utils.toArray<HTMLElement>(".mech-count");
      const prog = { v: 0 };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: band.current,
            start: "top top",
            end: "+=75%",
            pin: true,
            scrub: 0.6,
          },
        })
        .to(prog, {
          v: 1,
          ease: "none",
          onUpdate: () => {
            for (const el of counters) {
              const target = Number(el.dataset.target);
              const decimals = Number(el.dataset.decimals ?? 0);
              const val = target * prog.v;
              el.textContent = val.toLocaleString("en-US", {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              });
            }
          },
        })
        .from(".mech-band-rule", { scaleX: 0, transformOrigin: "left center", ease: "none", duration: 0.3 }, 0)
        .from(".mech-band-note", { opacity: 0, y: 20, ease: "power2.out", duration: 0.2 }, 0.6);
    }, root);
    return () => ctx.revert();
  }, []);

  // Static figures under reduced motion (counters render final values).
  return (
    <section ref={root} id="mechanism" className="relative scroll-mt-16">
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-10 md:pt-36">
        <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-4">
          <p className="ed-caps text-[var(--ink-soft)]">01 — The practice</p>
          <p className="ed-caps text-[var(--ink-faint)]">Shown, not claimed</p>
        </div>

        <div className="mech-grid mt-16 space-y-20 md:mt-24 md:space-y-28">
          {STATEMENTS.map((s, i) => (
            <article
              key={s.n}
              className={
                i % 2 === 1
                  ? "md:grid md:grid-cols-12 md:gap-10"
                  : "md:grid md:grid-cols-12 md:gap-10"
              }
            >
              <div className={i % 2 === 1 ? "mech-item md:col-span-8 md:col-start-5" : "mech-item md:col-span-8"}>
                <div className="mech-rule mb-6 h-px w-full bg-[var(--rule)] md:hidden" />
                <div className="flex items-baseline gap-6">
                  <span className="ed-figure text-[0.8rem] text-[var(--plum)]">{s.n}</span>
                  <h2 className="ed-display text-[clamp(2rem,4.4vw,3.6rem)]">{s.title}</h2>
                </div>
                <p className="mt-5 max-w-[58ch] text-[1.02rem] leading-[1.75] font-light text-[var(--ink-soft)] md:pl-[3.4rem]">
                  {s.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Pinned ledger */}
      <div ref={band} className="mt-24 md:mt-36">
        <div className="border-y border-[var(--rule)] bg-[var(--paper-deep)]">
          <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-6 py-16 md:px-10">
            <div className="flex items-baseline justify-between">
              <p className="ed-caps text-[var(--ink-soft)]">The sample ledger</p>
              <p className="ed-caps text-[var(--ink-faint)]">Fig. 1 — fixture data</p>
            </div>
            <div className="mech-band-rule mt-8 h-px bg-[var(--rule-strong)]" />
            <dl className="mt-14 grid grid-cols-2 gap-y-12 md:mt-20 md:grid-cols-4 md:gap-x-10">
              {[
                { label: "Detention value on the ledger", target: 2180, prefix: "$", decimals: 0 },
                { label: "Dwell events measured", target: 10, decimals: 0 },
                { label: "Claims drafted", target: 7, decimals: 0 },
                { label: "Share of elapsed wait captured", target: 34, suffix: "%", decimals: 0 },
              ].map((f) => (
                <div key={f.label}>
                  <dt className="ed-caps max-w-[16ch] text-[0.6875rem] leading-[1.8] text-[var(--ink-faint)]">{f.label}</dt>
                  <dd className="ed-figure mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-none text-[var(--plum)]">
                    {f.prefix}
                    <span
                      className="mech-count"
                      data-target={f.target}
                      data-decimals={f.decimals}
                    >
                      {f.target.toLocaleString("en-US")}
                    </span>
                    {f.suffix}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mech-band-note mt-16 max-w-[62ch] text-[0.9rem] leading-relaxed italic text-[var(--ink-soft)]">
              Every figure above is computed from the fixture ledger shipped
              with the preview — sample data for walking the product, not
              customer results. The dashboard reads the same numbers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
