"use client";

import { useState } from "react";
import Link from "next/link";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors = { name?: string; email?: string; fleet?: string };

export function Inquiry() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const fleet = String(data.get("fleet") ?? "");

    const next: Errors = {};
    if (!name) next.name = "Tell us who to address.";
    if (!EMAIL.test(email)) next.email = "A work email, please.";
    if (!fleet) next.fleet = "Choose your fleet size.";
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  }

  return (
    <section id="inquiry" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-10 md:pt-32">
        <div className="border-t border-[var(--rule)] pt-14 md:pt-20">
          <div className="grid gap-14 md:grid-cols-[1.05fr_0.95fr] md:gap-24">
            <div>
              <p className="ed-caps text-[var(--ink-soft)]">05 — The pilot</p>
              <h2 className="ed-display mt-6 text-[clamp(2.6rem,5.6vw,4.6rem)]">
                Begin the <em className="text-[var(--plum)]">pilot</em>.
              </h2>
              <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-[1.75] font-light text-[var(--ink-soft)]">
                Tell us the shape of your fleet. The preview already runs on a
                sample ledger — rate cons, dwell events, drafted claims — so
                you can walk the whole mechanism before a single real document
                is involved.
              </p>
              <ul className="mt-10 space-y-3 border-t border-[var(--rule)] pt-6 text-[0.9rem] text-[var(--ink-soft)]">
                {[
                  "Ten to a hundred power units.",
                  "A person approves every claim; sending is separate.",
                  "Your rate cons never train a model.",
                ].map((line) => (
                  <li key={line} className="flex items-baseline gap-3">
                    <span aria-hidden="true" className="h-1 w-1 shrink-0 translate-y-[-2px] rounded-full bg-[var(--plum)]" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:pt-10">
              {sent ? (
                <div role="status" className="ed-frame bg-[var(--paper-deep)] p-7 md:p-9">
                  <p className="ed-caps text-[var(--plum)]">Received locally</p>
                  <p className="ed-display mt-4 text-[1.7rem] leading-tight">Thank you — and an honest note.</p>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
                    This preview has no backend, so your details were validated
                    in the browser and <strong className="font-medium">not sent anywhere</strong>.
                    Accounts and contact arrive with the co-founder&apos;s
                    backend. Until then, the dashboard is the real tour:
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link href="/dashboard" className="ed-cta">Open the dashboard →</Link>
                    <button type="button" onClick={() => setSent(false)} className="ed-caps ed-link text-[var(--ink-soft)]">
                      Edit the form
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-9">
                  <div>
                    <label htmlFor="inq-name" className="ed-caps text-[var(--ink-faint)]">Name</label>
                    <input
                      id="inq-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      className="ed-field mt-2"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "inq-name-err" : undefined}
                      placeholder="Jordan Mendez"
                    />
                    {errors.name && <p id="inq-name-err" role="alert" className="mt-2 text-[0.8rem] text-[var(--plum)]">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="inq-email" className="ed-caps text-[var(--ink-faint)]">Work email</label>
                    <input
                      id="inq-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      className="ed-field mt-2"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "inq-email-err" : undefined}
                      placeholder="jordan@carrier.com"
                    />
                    {errors.email && <p id="inq-email-err" role="alert" className="mt-2 text-[0.8rem] text-[var(--plum)]">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="inq-fleet" className="ed-caps text-[var(--ink-faint)]">Power units</label>
                    <select
                      id="inq-fleet"
                      name="fleet"
                      defaultValue=""
                      className="ed-field mt-2 cursor-pointer"
                      aria-invalid={!!errors.fleet}
                      aria-describedby={errors.fleet ? "inq-fleet-err" : undefined}
                    >
                      <option value="" disabled>Select fleet size</option>
                      <option value="10-24">10 – 24</option>
                      <option value="25-49">25 – 49</option>
                      <option value="50-100">50 – 100</option>
                    </select>
                    {errors.fleet && <p id="inq-fleet-err" role="alert" className="mt-2 text-[0.8rem] text-[var(--plum)]">{errors.fleet}</p>}
                  </div>
                  <div className="pt-2">
                    <button type="submit" className="ed-cta w-full justify-center sm:w-auto">
                      Request a pilot call
                      <span aria-hidden="true">→</span>
                    </button>
                    <p className="mt-5 max-w-[44ch] text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">
                      Frontend preview only: the form validates in your browser
                      and submits nowhere. No account is created.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
