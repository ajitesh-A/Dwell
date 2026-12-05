# Dwell — Business Roadmap (Zero → First Customers → Repeatable Revenue)

Solo-founder pathway. Month 1 = **Dec 2026**. Read with `01_Business_Plan.md`. Technical work runs in parallel — see `03_Technical_Roadmap.md`. Nothing here has been executed.

**Rules of the road**
1. Talk to customers before and during every build phase.
2. Never build for a customer who hasn't seen their own numbers.
3. One channel at a time until it fails or works.
4. Every phase ends in a gate with pass/fail criteria. Fail = change something, not "try harder".

---

## Phase 0 — Foundation and validation (Weeks 1–6, Dec 2026 – mid Jan 2027)

### Week 1 — Set up the business shell
| Task | Detail | Done when |
|---|---|---|
| Decide structure | Delaware entity (Stripe Atlas-type) vs UAE-only. Talk to a cross-border accountant and a UAE licensing consultant (see Budget lines) | Written decision |
| Brand + domains | Primary domain + 3 outbound sending domains (never cold-email from the main domain) | Domains owned |
| Email + phone | Google Workspace, 3 mailboxes, US phone number | Mailboxes warming (needs 2–3 weeks before volume) |
| Bank + payments | US-facing bank/Wise and Stripe once entity exists | Can invoice in USD |
| Tooling | Free CRM, scheduler, note-taker/recorder (with consent), scoreboard sheet | CRM has stage columns |
| Partner applications (do Day 1) | Samsara partner application ([process](https://developers.samsara.com/docs/application-process): weekly review, company email required); Motive Technology Partner application; ask aggregator(s) for quotes | Applications submitted, replies logged |
| Competitor recon | Sign up/book demos for Bubba.ai, DockChron, EKA, Ditat; screenshot pricing and flows | 1-page competitor matrix |
| **Specialist:** `/office-hours` | Run the six forcing questions on this plan; record answers | Decisions logged |

### Weeks 1–3 — Build the lead list (free)
1. Download FMCSA census data ([source](https://catalog.data.gov/dataset/motor-carrier-registrations-census-files)).
2. Filter: active, for-hire interstate, 10–100 power units, cargo (refrigerated first), US states by time-zone priority (Eastern/Central first — closest to Dubai evenings).
3. Rank by: fleet size 20–60, authority age >2 years, safety record clean (they run a real business).
4. Enrich with Apollo-type data for owner/ops contact, email and mobile; verify emails before sending.
5. Target: **1,500 qualified contacts** in the CRM by week 3.
(`/scrape` can help with public-page research; prefer bulk data over scraping where it exists.)

### Weeks 2–6 — Customer discovery (20+ conversations)
- **Who:** owners, ops managers, billing clerks, bookkeepers, factoring reps.
- **How:** call first (7–9am local = ~4–6pm Dubai for East Coast), then email/LinkedIn. Ask for 15 minutes; promise a free analysis, not a pitch.
- **Interview script (don't pitch):** How many trucks, which ELD, which TMS? Last time a truck waited >2 hours — what happened, who billed it, how long to get paid? What share of detention do you bill? What do brokers say? Who does it? What would a fix be worth? What have you tried (Bubba, TMS features)?
- **Log:** billable-detention estimate, who owns billing, ELD, TMS, willingness to pay, objections.

### Weeks 3–6 — Concierge **Detention Leak Audit** (manual, no product)
Offer: *"Send me 90 days of stop/arrival-departure data and the rate-cons for those loads. I'll show you exactly what detention you were owed vs. what you collected."*
- Inputs: ELD export or read-only access; 90 days of rate-cons; invoice/payment data if available.
- Output: 5–7 page PDF: events detected, dollars owed under contract, dollars invoiced, gaps, 3 sample claim packets, top brokers/facilities by dwell. (`/make-pdf` for polish.)
- Do 5+ for free, then 10+ at no charge if they refer a peer. Use Claude interactively for extraction; keep a human-verified spreadsheet. This is **your labelled evaluation set** for the product.
- Get written consent and an NDA/data-handling note before receiving any customer data; delete on request.

### Gate G0 (end of Week 6)
Pass: ≥20 conversations; ≥8 say they'd pay at tier prices; ≥5 audits show ≥5% billable-detention share; ≥3 verbal pilot commitments.
Fail paths: (a) detention share too low → move to adjacent accessorials (layover, TONU, lumper) or another vertical; (b) they won't pay a platform but like the outcome → **managed-service** at success fee; (c) competitors satisfy them → pick a narrower niche (reefer only, or a specific ELD marketplace).

---

## Phase 1 — Build the MVP and line up design partners (Weeks 7–16, mid Jan – Mar 2027)

Business tasks while the technical roadmap runs:
| Week | Task |
|---|---|
| 7 | Lock pricing tiers using audit results; write a one-page offer and a pricing page draft |
| 7–8 | Legal: lawyer review of MSA, ToS, Privacy Policy, DPA (see Budget). Add a "Data we collect and why" page (driver location data is sensitive) |
| 8 | Marketing site + **detention calculator** (lead magnet; `/design-shotgun` → `/design-html` for options) |
| 8–12 | Recruit **5 design partners** from audit participants. Terms: free 60 days, then 50% off for 12 months; weekly 20-min feedback call; case study; reference |
| 10–14 | Start content: 2 short posts/week about detention math from anonymised audit data; join 2–3 state trucking associations (member events) |
| 12 | Insurance quote and bind before live customer data |
| 14–16 | Prepare onboarding checklist, 5-minute video, support inbox, status page |

**Gate G2 (Week ~14, technical):** extraction accuracy ≥95% on eval set; first internal claim packet generated; security checklist passed. If not, **don't** onboard pilots.

---

## Phase 2 — Pilots (Months 4–6, Mar – May 2027)

1. Onboard design partners one at a time (not all at once). Founder-led: screen-share, connect ELD (OAuth), forward rate-cons, import 90-day history.
2. Success definition per pilot: **first claim sent within 7 days**; ≥$ detected in first 30 days; owner approves ≥80% of drafts.
3. Weekly: review every claim yourself, track broker responses, improve templates and per-broker notes.
4. Month 5: convert design partners to paid; ask each for a testimonial and 2 referrals.
5. Start paid acquisition of customers beyond the pilot group using the outreach engine (below).

**Gate G3 (Month 5):** ≥3 of 5 partners convert; broker approval rate ≥50%; at least one partner can quote a recovered-dollar figure publicly.

---

## Phase 3 — Repeatable acquisition (Months 5–9, Apr – Aug 2027)

### The outreach engine (steady state)
| Channel | Action | Target volume | Notes |
|---|---|---|---|
| Phone | 20–30 calls/day in US morning hours | 100+/wk | Owners answer phones; highest reply rate in trucking |
| Email | 3 sending domains, ≤30–40 sends/mailbox/day, 4-step sequence, verified addresses only | 400+/wk | Include physical address + opt-out (CAN-SPAM) |
| LinkedIn | 20 connection requests/day to ops/billing roles | 100/wk | Soft touch; share detention-math content |
| Referrals | Ask every pilot for 2 intros | 2/customer | Highest conversion |
| Partners | Trucking factoring companies, trucking bookkeepers, dispatch/back-office services, state associations | 1 partner call/week | Revenue share (e.g. 10–15% first year) is optional; test |
| Marketplaces | Samsara/Motive app listing once approved | passive | Credibility more than volume |
| Content/SEO | Calculator, "how to bill detention", rate-con clause guides | 2/wk | Slow burn; compounding |
| Events | State associations; MATS-type show only after ≥3 paying customers | optional | Deferred in budget |

### Funnel assumptions (replace with real data weekly)
Outreach → conversation 2%; conversation → audit 40%; audit → live pilot 50%; pilot → paid 70% ⇒ ~**14% from conversation to paying customer (0.4 × 0.5 × 0.7), ~0.3% outreach→customer**. Base scenario (23 customers) needs ~66 audits, ~165 conversations, ~8,000 contacts touched over ~9 months (~900/month). If your real conversion is half, either double activity or improve the offer — don't assume.

### Sales process (single-founder, 4 stages)
1. **Discovery (15 min):** qualify — trucks, ELD, billable share, who bills, broker mix.
2. **Audit (free, 3–5 days):** deliver PDF.
3. **Results call (30 min):** show dollars; propose pilot + tier.
4. **Pilot (30 days live) → paid:** card/ACH on file at day 21; month-to-month, annual optional.

### Objections and answers
| Objection | Response |
|---|---|
| "Brokers will get angry" | You approve every claim; tone presets; per-broker "no auto-escalation" |
| "We already bill detention" | Audit shows the gap (you billed X of Y); start with unbilled events |
| "Our TMS does that" | Show the TMS workflow gap: contract clause + ELD proof + follow-up |
| "Why not Bubba/other?" | Back-office workflow, service-level onboarding, price tied to your results, human approval |
| "Data security" | Read-only, minimal retention, DPA, insurance; ELD OAuth revocable anytime |
| "Too expensive" | Show ValueModel: price vs incremental recovery; offer performance plan |

---

## Phase 4 — Operations and retention (Months 6–10)

- **Onboarding SOP** (target <30 min): connect ELD → forward rate-cons → confirm geofence list → import history → approve first claim. Track time-to-first-claim.
- **Support:** one inbox, SLA 1 business day (US hours), canned answers for the top 10 issues. Weekly "recovery digest" email per customer.
- **Customer health score:** claims approved/week, dollars collected, last login, open disputes. Call anyone with zero claims in 14 days.
- **Collections:** Stripe auto-pay; dunning emails; ACH preferred.
- **Customer advisory:** monthly 30 min call with top 3 customers.
- **Pricing tests:** add annual plan, add performance plan, consider add-ons (layover/TONU, lumper receipts, additional users) — one test at a time.
- **Hiring triggers:** VA (support + data entry) at ~8 customers; part-time developer (second ELD) at ~$10K MRR; first US-time-zone CS/sales hire at ~$25K MRR; trucking-industry advisor (equity or modest retainer) as soon as one is willing.

---

## Phase 5 — Scale decisions (Months 10–18)

| Option | Trigger | Notes |
|---|---|---|
| Add ELD/aggregator coverage | >30% of qualified leads on an unsupported ELD | Quote aggregators; compare to direct APIs |
| Add accessorials (layover, TONU, lumper, driver assist) | Customers ask unprompted | Same rate-con parsing; bigger value per customer |
| Broker/TMS integrations | >10 customers on same TMS | Partnership rather than build-all |
| Mid-size/enterprise (100+ trucks) | Security/SOC 2 requested repeatedly | Needs SOC 2, SSO, pen test (deferred budget) |
| Funding | ≥$10K MRR, ≥10 customers, churn <5%/mo | Optional; use traction, not slides |
| Exit/partnership optionality | Strong data + customers | ELD vendors, TMS vendors, factoring firms are natural acquirers |

---

## KPIs by stage

| Stage | KPI | Target |
|---|---|---|
| Discovery | Conversations/week | 8–10 |
| Audit | Audits delivered | 5 by G0 |
| Pilot | Time to first claim | ≤7 days |
| Product | Claim approval rate (by owner) | ≥80% |
| Outcome | Broker approval/payment rate | ≥50% in 60 days |
| Revenue | New MRR/month | per scenario in Budget › Plan |
| Retention | Monthly churn | <5% |
| Efficiency | Founder hours per customer per month | <3 at 20 customers |

## Kill / pivot rules
- After 20 conversations, fewer than 5 would pay → stop building, rethink niche.
- Audits show median billable share <5% → pivot accessorial scope or segment (reefer-only).
- Fewer than 3 of 5 design partners convert → move to managed-service/success-fee and re-price.
- ELD access blocked and no aggregator route within budget → pause product, run service model until access restored.

## 90-day starter checklist (copy into your task tool)
- [ ] Day 1: submit Samsara + Motive partner applications; request aggregator quotes
- [ ] Day 1–3: domains, mailboxes (start warm-up), CRM, scoreboard
- [ ] Week 1: competitor demos; counsel/accountant calls; entity decision
- [ ] Week 1–3: 1,500 qualified contacts
- [ ] Week 2–6: 20+ discovery conversations
- [ ] Week 3–6: 5+ concierge audits (with consent/NDA)
- [ ] Week 6: Gate G0 review with `/office-hours` + `/plan-ceo-review`
- [ ] Week 7–8: pricing page, lawyer review, calculator landing page
- [ ] Week 8–12: sign 5 design partners
- [ ] Week 12: insurance bound; onboarding SOP drafted
- [ ] Week 14: Gate G2 (accuracy), then onboard partner #1
