# Dwell — Business Plan v2 (Solo Founder Edition)

**Prepared:** 29 Nov 2026 · **Founder:** Sai Srijan, Dubai, UAE · **Market:** US trucking carriers, 10–100 power units
**Companion files:** `02_Business_Roadmap.md` · `03_Technical_Roadmap.md` · `04_PRD.md` · `Dwell_Budget_v2.xlsx` / `.csv` · `Dwell_Pitch_Deck_v2.pptx`

> Scope note: this is a planning package only. Nothing has been built, coded, deployed or shipped. Every number marked **ASSUMPTION** must be validated before you rely on it.

---

## 0. Executive summary

Dwell reads a carrier's rate confirmations, watches ELD location data, detects when a truck waits past the contract's free time, and drafts a proof-backed detention claim for a human to approve and send.

**What the analysis found about the original materials (details in §2):**

1. The problem is real and well documented. The solution is **not uncontested**: Bubba.ai, DockChron, EKA DockTime, Ditat and Toro (and TrackFlo on the broker side) already sell some version of this. The "open niche" claim in the old deck is false and must be removed.
2. The old deck's headline plan — **$80K MRR, 48 customers, 12 months, solo, 4-week MVP, <1K AED** — is not a credible plan. A realistic 12-month outcome is **~$8K / ~$17K / ~$33K MRR** (Conservative / Base / Stretch).
3. Several facts were wrong or unsupported (a maritime regulation cited as a trucking tailwind, AED conversion errors, margin figures that disagree between slides, a $40/customer AI cost that is really <$5).
4. A **structural risk** was missing: Motive's API terms restrict data use to internal use, require written consent to distribute an app, and prohibit building derivative aggregations or models from user data. That directly affects the "per-broker data moat" and the choice of first ELD integration.

**Recommended path:** validate first with a *concierge detention audit* (no software), build a thin MVP on **Samsara first** (self-serve partner application), price at **~$20/truck/month** in three tiers, sell founder-led via FMCSA-sourced outreach + trucking back-office channels, and fund only what the budget requires: **~$6.6K one-time + ~$1.0–1.1K/month at full run-rate, peak business cash need ~$8.3K (Base)**, plus 9–12 months of your personal runway.

---

## 1. Problem and solution (re-studied)

### 1.1 The problem, with sourced numbers

| Claim | Evidence | Caveat |
|---|---|---|
| Drivers are detained on **39.3%** of stops; reefer **56.2%** | ATRI 2024 detention study (via [Trucknews](https://www.trucknews.com/transportation/truck-driver-detention-costs-industry-15-billion-in-2023-atri)) | "Detained" is any length, not only billable |
| Detention costs the industry **~$15B/yr** ($11.5B lost productivity + $3.6B direct expense) | Same | Mostly *driver productivity*, not recoverable invoices. **Do not use $15B as Dwell's TAM** |
| **94.5%** of fleets charge detention but fewer than half of invoices are paid; TL carriers paid on **55%** of invoices | Same | Measures *billed-but-unpaid*. The old deck's "fewer than half of claims ever get billed" mixes this up |
| ~1 in 10 stops has excess detention, averaging **1.4 h** beyond the 2 h standard (19% of stops for medium carriers) | [FMCSA detention study](https://www.fmcsa.dot.gov/research-and-analysis/impact-driver-detention-time-safety-and-operations) (2014 data) | Old data; treat as a floor-to-mid estimate |
| Some brokers require detention billed within **24 hours / in real time** | [FreightWaves, Ditat case](https://www.freightwaves.com/news/never-miss-out-on-detention-time-reimbursement-again) | Sponsored article; still consistent with industry practice. **Breaks the old 3/7/14-day-only follow-up design** |

**Root causes Dwell can actually attack:** (1) contract terms are buried in inconsistent PDFs; (2) nobody joins ELD timestamps to those terms; (3) claims are filed late, with weak evidence, or not at all; (4) follow-up is manual and awkward with brokers the carrier wants to keep.

### 1.2 The solution, tightened

Dwell = **rate-con terms + ELD dwell evidence + broker-ready claim + follow-up + outcome tracking**, bolt-on, human-approved. What changes in v2:

- **Real-time notice, not just after-the-fact claims.** When a truck passes free time, Dwell drafts/sends a "detention accruing" notice to the broker while the truck is still on site, then files the full claim within 24–48 h. Follow-up cadence stays, but starts from there.
- **Claim packet quality is the product.** Timestamped arrival/departure, map screenshot, the exact contract clause quoted with page reference, rate math, POD/BOL references. The goal: a broker AP clerk can approve it without a phone call.
- **Data minimisation.** Store only geofence entry/exit and the pings needed as evidence around each stop — not full GPS breadcrumbs. This is cheaper, safer for driver privacy, and easier to defend under ELD partner terms.

---

## 2. Audit of the original files

| # | Finding | Severity | Fix in v2 |
|---|---|---|---|
| 1 | "Niche is open / no competitors" — false (see §4) | High | Re-position; add competition slide |
| 2 | **Motive API terms** ([Motive API ToS](https://gomotive.com/legal/api-terms-of-service/)): internal use only; distributing an app needs written consent; no derivative aggregations/models from User Data; 24-hour incident reporting; may terminate for any reason | High | Samsara first; apply to Motive's partner program in parallel; build the moat from claim-outcome data you own; counsel review |
| 3 | $80K MRR / 48 customers in 12 months solo | High | 3 scenarios; $8K/$17K/$33K |
| 4 | "FMC 2026 detention rules" cited as tailwind — FMC is the **Federal Maritime Commission** (ocean container demurrage), not trucking | Medium | Removed |
| 5 | Price $1,499 for 40 trucks (~$37.5/truck) consumes ~2/3 of modelled incremental recovery | High | ~$20/truck; tiers $349 / $799 / $1,499 |
| 6 | Unit economics: 74% (slide 10) vs 91–92% (slide 12); AI $40/mo and ELD $220/mo unsourced | Medium | Defined COGS; AI ≈ $5; ELD = placeholder pending quotes |
| 7 | Arithmetic: Supabase $25 → 146 AED (should be ~92); domain 55 AED (~44); deck Month-1 402 AED (should be ~356); penetration 0.16% (should be 0.107% on 45,000 carriers) | Low | Corrected in `Dwell_Budget_v2.xlsx` › Reconciliation |
| 8 | Budget excluded legal, insurance, entity, sales tooling, accounting | High | Added; one-time ≈ $6.6K |
| 9 | "<1K AED / 4-week MVP" | Medium | 8–10 week MVP after 4–6 weeks validation |
| 10 | "$15B lost" used as headline market | Medium | Bottom-up market (§3) |
| 11 | Follow-up only at 3/7/14 days | Medium | Real-time notice + 24–48 h claim |
| 12 | Hosting/ELD partner terms, privacy, insurance, email deliverability not planned | Medium | Added to roadmaps and risk register |

---

## 3. Market

**Bottom-up, not top-down.** ICP ≈ 45,000 US carriers with 10–100 power units (old deck figure, **unverified** — recount in week 1 from the free [FMCSA census files](https://catalog.data.gov/dataset/motor-carrier-registrations-census-files), filtering by power units, for-hire, and cargo type).

Illustrative serviceable revenue: if 30% have a supported ELD (Samsara/Motive/others) and meaningful broker freight, that's ~13,500 carriers × ~$9.6K/yr ≈ **$130M** serviceable annual revenue (ASSUMPTION chain). You need ~0.15–0.2% of that for the Base case. Market size is not your constraint; **trust and sales capacity** are.

**Segments to start with (in order):** (1) reefer carriers (56% detention rate), (2) dry-van carriers heavy in broker freight, (3) flatbed later. Start with **20–60 truck fleets** that have a back-office person but no TMS-integrated detention workflow.

---

## 4. Competition and positioning

| Player | What they do | Source | Implication |
|---|---|---|---|
| **Bubba.ai** | ELD-geofence dwell clock, compares to load terms, notifies broker, logs claim; targets owner-operators through enterprise; 100+ ELDs | [bubba.ai](https://bubba.ai/solutions/detention-management) | Closest direct competitor; offers a free start. Do not out-feature them; out-focus |
| **DockChron** | Connects telematics, TMS, rate-cons, contracts → GPS-verified invoice line items for carriers | [Geotab Marketplace](https://marketplace.geotab.com/partner/dockchron/) | Broader accessorial scope; likely more enterprise |
| **EKA DockTime, Ditat, Toro TMS, Trimble TMW** | Detention inside TMS or telematics-timed invoices | [US Tech Automations comparison](https://ustechautomations.com/resources/blog/best-trucking-detention-software-2027) | Strong with carriers that already use that TMS; heavy to adopt |
| **TrackFlo** | Broker-side audit of past loads | same | Broker-side; not direct, but shows the data path |
| **Tenstreet True Load Time** | Facility wait-time reputation database | same | Complement, not substitute |

(Competitor details come from vendor pages and an aggregator blog; verify with demos — sign up as a prospect for each in Month 1.)

**Positioning for Dwell (v2):**
> *The detention claim desk for 10–100 truck carriers: connects to the ELD you already have, doesn't touch your TMS, and gives you a claim packet brokers can't argue with — with a human approving every send.*

**Honest differentiation, ranked by durability:**
1. **Workflow fit for the back-office person** (approval queue, evidence packet, per-broker follow-up) rather than a dispatcher/owner-operator tool.
2. **Service-heavy onboarding** — you personally set up the first 20 customers (they won't). Larger vendors can't afford this.
3. **Per-broker playbooks** built from *claim outcomes you own* (who disputes what, which evidence wins). Confirm legality of using any ELD-derived data with counsel before relying on it.
4. **Reefer / mid-size focus** and a price that matches the ROI (§6).
5. **Speed to first claim** (target ≤7 days from signup).

If validation shows buyers see Dwell as "Bubba but smaller," the fallback is a **managed-service model** (you or a VA file the claims; fee = share of recovered detention) — see kill/pivot rules in the Business Roadmap.

---

## 5. Customer and buyer

**ICP:** US for-hire truckload/reefer carriers, 10–100 power units, ≥40% broker freight, on Samsara or Motive (others later), someone in the office who bills.
**Buyer:** 10–30 trucks → owner/president. 30–100 trucks → ops manager / controller / safety-compliance lead. **Users:** dispatcher + billing clerk. **Blockers:** the person who owns the broker relationships (fear of annoying brokers) — hence the approval gate and tone controls.
**Disqualify:** fleets with <5% billable detention share (product won't pay back at base price), fleets with mostly shipper-direct freight and no accessorial friction, fleets on unsupported ELDs.

---

## 6. Offer, pricing and unit economics

### 6.1 Value hypothesis (editable in `Dwell_Budget_v2.xlsx` › ValueModel)

35-truck fleet, 5 stops/truck/week, 10% billable-detention share (FMCSA/ATRI), 1.4 h average billable, $60/h (ASSUMPTION), collected 40% today → 70% with Dwell:
**Incremental recovery ≈ $1,911/month vs $800 price ⇒ ~2.4x return.** At a 19% share (medium carriers/FMCSA) it is ~$3,600/month; at 5% it is ~$960/month — roughly break-even at base price. *Qualify on this number.*

### 6.2 Pricing (replaces $1,499 flat)

| Tier | Fleet size | Price/mo | ≈ per truck |
|---|---|---|---|
| Starter | 10–24 trucks | **$349** | $15–35 |
| Growth | 25–59 trucks | **$799** | $14–32 |
| Scale | 60–100 trucks | **$1,499** | $15–25 |

Annual prepay = 2 months free. **Design partners (first 5):** free for 60 days, then 50% off for 12 months in exchange for weekly feedback, a case study and a reference call. Test an alternative **performance plan** in interviews: $149/mo + 10% of detention recovered through Dwell (aligns incentives in a low-trust industry; harder to forecast).

### 6.3 Unit economics (v2 definitions)

COGS = AI + ELD data + variable infra + payment fees. Base: AI ≈ $5 ([Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing): $0.10 in / $0.50 out per million tokens), ELD data = **placeholder $1/truck/mo pending quotes**, infra $5, Stripe ≈ 2%. Gross margin ≈ **92%** at $800 ARPA; if ELD data costs $5/truck it falls to ~75%. **Get ELD quotes before locking prices.** Founder time is excluded and is the real cost until you hire.

### 6.4 12-month scenarios (all computed in the workbook)

| | Conservative | Base | Stretch |
|---|---|---|---|
| New paying customers | 12 | 23 | 40 |
| Active at M12 (3% monthly churn) | 11 | 21 | 37 |
| MRR at M12 | ~$7.7K | ~$16.9K | ~$32.9K |
| ARR run-rate | ~$93K | ~$203K | ~$395K |
| Peak business cash need | ~$8.3K | ~$8.3K | ~$7.5K |

The $80K MRR in the old deck would take roughly 90–100 customers at these prices — a Year-2/3 outcome with a team, not a solo Year-1 plan. These are gross, pre-tax, pre-founder-pay numbers.

---

## 7. Go-to-market (summary; full playbook in `02_Business_Roadmap.md`)

1. **Validate (weeks 1–6):** 20+ carrier-owner/back-office interviews; run 5+ **free 90-day Detention Leak Audits** manually (their ELD export + rate-cons → PDF report). This is validation, lead-gen, pricing proof and your first extraction test set at once.
2. **Source leads:** free FMCSA census data (filter by power units, for-hire, cargo) → enrich with Apollo-type tool → phone first (owners answer phones 7–9am local = ~4–6pm Dubai) + email from secondary domains + LinkedIn.
3. **Channels with leverage:** state trucking associations, trucking-specialist factoring companies and bookkeepers/back-office outsourcers (they see rate-cons and want a new revenue lever for clients), Samsara/Motive marketplaces (slow, credibility), a free **detention calculator** landing page.
4. **Convert:** discovery call → audit → results call → 30-day live pilot → paid. Onboarding in <30 minutes; first claim in ≤7 days.
5. **Retain:** weekly recovery digest ("Dwell recovered $X this week"), per-broker dashboard, no-surprise monthly invoice.

---

## 8. Product and technology (summary; full plan in `03_Technical_Roadmap.md`)

MVP = ELD (Samsara first) + rate-con intake (email/upload) + LLM extraction with cited clause + dwell detection + claim packet PDF + approval queue + notice/follow-up emails + recovery dashboard. Stack stays as you chose (Next.js, Supabase, Vercel, Resend, Claude Haiku with Sonnet fallback) — it is sound for a solo founder. Extraction accuracy is gated by a labelled test set **before** any customer sees output.

---

## 9. Legal, compliance, risk

| Risk | Likelihood / Impact | Mitigation |
|---|---|---|
| ELD API access restricted or revoked (Motive terms allow termination for any reason with notice) | Med / High | Samsara first; aggregator fallback; avoid single-vendor dependency; never store more data than needed |
| Direct competitor (Bubba.ai etc.) wins the segment | High / High | Niche focus, service-heavy onboarding, speed; validate willingness to pay *against* them in interviews |
| Carriers won't pay / detention share too low | Med / High | Audit-before-build; qualify on billable share; kill rule §10 of roadmap |
| Extraction errors cause a wrong claim | Med / Med | Human approval gate, cited clauses, eval set, low-confidence flags |
| Broker retaliation / relationship harm | Med / Med | Tone presets, carrier-branded Reply-To, per-broker "do not auto-escalate" |
| Deliverability (claims land in spam) | Med / Med | Dedicated sending subdomain, SPF/DKIM/DMARC; later send via carrier's own mailbox (OAuth) |
| Security incident exposing ELD/location data | Low / High | RLS, encrypted tokens, minimal retention, incident runbook (24 h reporting under Motive terms), cyber insurance |
| Cross-border tax / licensing mistakes | Med / Med | Cross-border accountant; UAE licensing advice; US entity |
| Solo-founder overload / bus factor | High / Med | Scope discipline, runbooks, VA at 8 customers, weekly time budget |
| Cash / runway | Low / High | Business cash need is small (~$8K); personal runway is the real constraint — 9–12 months |
| Regulatory | Low | No trucking-detention regulator applies; the FMC rule is maritime. Monitor FMCSA/Congressional detention-pay proposals |

**Legal structure (decision for you, confirm with advisors):** US-facing B2B contracts, Stripe payouts and customer trust favour a **Delaware entity** (Stripe Atlas-type, ~$500 + yearly costs) plus whatever UAE licence you need to operate from Dubai. C-corp keeps venture funding possible; an LLC is simpler if you stay bootstrapped. Budget for a cross-border accountant.

---

## 10. Financial plan

Full detail in `Dwell_Budget_v2.xlsx` (Summary, Budget, Plan, ValueModel, Reconciliation).

- **One-time (included):** $6,560 (≈ AED 24.1K): entity $500, UAE licence/advisory placeholder $2,500, lawyer review $2,000, insurance $1,500, domains $60.
- **Monthly run-rate:** ~$241 in Month 1 → ~$1,032 at full run-rate (+10% contingency ≈ $1,135) once the VA starts.
- **Deferred (not in plan):** $15,350 — trade show, trademark, pen test, SOC 2 — each with a trigger.
- **Base case:** peak cumulative cash need ~$8.3K around Month 4 (Mar 2027), monthly net cash positive from Month 5, cumulative positive from Month 8 — *before founder pay and taxes*.
- **Funding:** bootstrap. External capital is optional and only makes sense after traction (≥$10K MRR, ≥10 customers, proven retention).

---

## 11. The specialist team (your Claude Code skills) — who does what, how, why

I applied each role's lens while analysing and drafting this plan. The skill commands below are the ones from your installed set; I have not run them (nothing is built or shipped). **When you start executing, invoke them at the points shown.** Descriptions follow your skill list.

| Role (command) | Applied in this plan to… | You invoke it when… | Why it matters for a solo founder |
|---|---|---|---|
| **YC Office Hours** (`/office-hours`) | Challenged the framing: "niche is open", $80K MRR, free 60 days, 4-week MVP. Produced the validation-first path and the kill rules | Start of Phase 0, and again before each pricing change | You have no co-founder to push back; this is your skeptic |
| **CEO / Founder** (`/plan-ceo-review`) | Chose **Hold Scope → Reduction** for MVP (cut features, not ambition); re-scoped moat and pricing | Before locking MVP scope and at each phase gate | Prevents building the "10-star" product before 1 customer pays |
| **Eng Manager** (`/plan-eng-review`) | Architecture, data flow, state machine, edge cases (time zones, overlapping geofences, missing pings) in the Technical Roadmap | Before writing the first line of code; before each major module | Forces hidden assumptions out when nobody reviews your design |
| **Senior Designer** (`/plan-design-review`) | Approval queue and claim packet UX priorities in the PRD | After wireframes, before building screens | The back-office person must clear a claim in <60 seconds |
| **Design Partner** (`/design-consultation`) | Brief for a lightweight `DESIGN.md` (trucking-ops tone: dense, calm, trustworthy) | Phase 1, before UI work | One consistent system avoids AI-template look |
| **Developer Experience Lead** (`/plan-devex-review`) | Parked: no developer users in MVP. Relevant later for a partner/TMS API and for the Samsara/Motive onboarding flow | Phase 5 (API/partner integrations) | Avoid over-investing early |
| **Staff Engineer** (`/review`) | Review gates on every PR (RLS holes, idempotency, timezone bugs) | Every feature branch before merge | Catches the production-only bugs you won't have a teammate to catch |
| **QA Lead** (`/qa`, `/qa-only`) | Test plan: extraction golden set, dwell-math fixtures, end-to-end claim flow | End of each phase; before pilots | Wrong claims cost trust; QA is your reputation insurance |
| **Chief Security Officer** (`/cso`) | Threat areas: OAuth token storage, tenant isolation, driver-location data, email spoofing | Before first real ELD connection; before production | ELD data + customer contracts raises the bar; ELD partners can audit you |
| **Release Engineer** (`/ship`, `/land-and-deploy`) | Release process and production gate | Only when you decide to ship (not now) | Repeatable release with tests and docs |
| **SRE** (`/canary`) | Post-deploy monitoring plan (errors, failed jobs, email bounces) | After each production deploy | You can't watch dashboards all day |
| **Performance Engineer** (`/benchmark`) | Baselines for dashboard/PDF generation and job latency | Before pilot scale-up | Keeps serverless costs and latency in check |
| **Technical Writer** (`/document-release`, `/document-generate`) | Docs plan: runbooks, onboarding guides, API docs | At each release | Docs are your support team |
| **Eval Planner** (`/eval-plan`) | Extraction accuracy eval: pre-registered pass bars, test set, stop rules, spend table | Before any LLM prompt is trusted with customer documents | Cheapest way to avoid a bad-claim incident |
| **Spec Author** (`/spec`) | Turn each PRD feature into an executable spec | Per feature, before coding | Reduces rework when AI writes the code |
| **Skill Editor** (`/write-skill`) | Possible Dwell-specific skills: "rate-con field checklist", "claim QA", "broker email tone" | After you repeat a workflow 3+ times | Compounds your leverage |
| **Spend Warden** (`/runaway-stopper`) | Guard rails on agent/token spend | When running long autonomous coding or eval runs | Keeps AI spend inside the budget |
| **Build Loop** (`/build-check`) | Pre-ship green-check loop | Before every `/ship` | Fewer broken deploys |
| **Data Extractor / QA Engineer** (`/scrape`, `/browse`) | Gathering competitor demo pages, public facility data, lead research in a real browser | Phase 0 research; later regression checks | Compress research time |
| **Diagram Maker / Publisher** (`/diagram`, `/make-pdf`) | Diagrams for architecture and flows; turning these `.md` plans into PDFs for advisors/investors | When sharing plans externally | One-command polished outputs |
| **Designer Who Codes / Design Explorer / Design Engineer** (`/design-review`, `/design-shotgun`, `/design-html`) | Landing page and detention-calculator design options | Phase 1, for the marketing site | Fast, good-looking site without a designer |
| **Eng Manager retro / Memory** (`/retro`, `/learn`) | Weekly retro and capturing lessons (prompts that fail, broker patterns) | Every Friday | Solo founders lose learnings; this keeps them |
| **Review pipeline** (`/autoplan`) | Run CEO → design → eng reviews on any new plan | When planning a big change | One command for a reviewed plan |

**Skipped on purpose (not relevant yet):** `/pair-agent`, `/ubicloud`, `/modernize`, `/deslop-shared-libs`, `/test-audit`, `/setup-browser-cookies`, `/design-motion`, `/qa` for API-only surfaces.

**Division of labour (you vs. the agents):** *You* do customer conversations, pricing decisions, relationship-sensitive wording and final approval of anything legal or financial. *The specialists* do review, structure, test planning and drafting. Never let an agent send outreach, change prices, sign anything or push to production without your explicit approval.

---

## 12. Weekly operating system for one person

Your time zone is UTC+4; US East is 8–9 hours behind in winter, 8 in summer (confirm).

| Block (Dubai time) | Purpose |
|---|---|
| ~4–9pm Mon–Thu | US business hours: calls, demos, pilots, support |
| Morning | Deep work: building, evals, writing |
| Fri | Retro, metrics, outbound batch prep |
| Weekend | Off or light research |

Weekly scoreboard (track in a sheet): contacts touched, replies, discovery calls, audits delivered, pilots live, paid, claims sent, $ detected, $ collected, broker approval rate, churn, cash.

---

## 13. Milestones and decision gates

| Gate | When | Pass criteria | If fail |
|---|---|---|---|
| G0 Problem proven | Week 6 | ≥20 interviews; ≥8 say they'd pay; ≥5 audits show ≥5% billable-detention share | Pivot to managed service or new niche |
| G1 Price proven | Week 8 | ≥3 verbal commitments at tier prices | Revisit performance pricing |
| G2 MVP accurate | Week ~14 | Extraction ≥95% on key fields on eval set; first claim sent | Extend build; do not onboard pilots |
| G3 Pilots work | Month 5 | ≥3 of 5 design partners convert; broker approval rate ≥50% | Fix packet/follow-up; consider service model |
| G4 Repeatable | Month 8 | ≥10 paying, <5% monthly churn, 1+ channel producing | Double down on best channel |
| G5 Hire | ~$10–15K MRR | Hire VA/CS, then part-time dev | — |

---

## 14. Sources

- [ATRI costs and consequences of detention, via Trucknews](https://www.trucknews.com/transportation/truck-driver-detention-costs-industry-15-billion-in-2023-atri)
- [FMCSA: impact of driver detention time](https://www.fmcsa.dot.gov/research-and-analysis/impact-driver-detention-time-safety-and-operations)
- [FreightWaves: detention reimbursement (sponsored)](https://www.freightwaves.com/news/never-miss-out-on-detention-time-reimbursement-again)
- [Bubba.ai detention management](https://bubba.ai/solutions/detention-management) · [DockChron on Geotab Marketplace](https://marketplace.geotab.com/partner/dockchron/) · [Trucking detention software comparison](https://ustechautomations.com/resources/blog/best-trucking-detention-software-2027)
- [Motive API Terms of Service](https://gomotive.com/legal/api-terms-of-service/) · [Motive Technology Partner Program](https://partner-program-directory.partnerfleet.io/partners/motive-technology-partner-program) · [Samsara partner application process](https://developers.samsara.com/docs/application-process)
- [Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [FMCSA census files (data.gov)](https://catalog.data.gov/dataset/motor-carrier-registrations-census-files)
- Unverified, carried over from your files: US trucking revenue figures, "TruckerCloud covers 50+ platforms", 45,000 carrier ICP, $500/trailer/week. Terminal/TruckerCloud pricing could not be retrieved — request quotes.
