# Dwell — Technical Roadmap (MVP → Production-Ready SaaS)

Solo-founder plan using the stack from your original files (Next.js, Supabase, Vercel, Resend, Claude). **This is a plan only — no code, infrastructure or accounts have been created.** Month 1 = Dec 2026; the business roadmap (`02_Business_Roadmap.md`) runs in parallel.

Facts verified for this plan: Claude Haiku 5.5 / Sonnet 5.5 prices ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)), Samsara partner application ([process](https://developers.samsara.com/docs/application-process)), Motive API terms ([ToS](https://gomotive.com/legal/api-terms-of-service/)). Endpoint names, rate limits and field names must be confirmed in each vendor's docs when you start.

---

## 1. Principles

1. **Human-in-the-loop always.** The system drafts; a person approves every outbound claim.
2. **Evidence first.** Every number in a claim must trace to a timestamp and a quoted contract clause.
3. **Boring tech, strong tenancy.** Postgres + row-level security (RLS); one org per tenant; no cross-tenant queries.
4. **Minimal data.** Keep stop-level evidence, not full GPS history. Smaller attack surface, lower cost, easier partner compliance.
5. **Idempotent and replayable.** Every job can run twice safely; every claim can be re-derived from stored evidence.
6. **Measure extraction before trusting it.** Eval set + pass bars before any customer sees output.
7. **Ship the thinnest slice that sends one real claim**, then widen.

---

## 2. Target architecture

```
 Carrier's email ──► inbound address (per org) ──► Edge Function: ingest
 Upload (UI) ───────────────────────────────────►   │ store PDF (Supabase Storage, private)
                                                     ▼
                                            Job queue (pg_cron + queue table)
                                                     ▼
                         Extraction worker ──► text extract / OCR fallback ──► Claude (Haiku → Sonnet fallback)
                                                     ▼  structured terms + cited clause + confidence
                                          Postgres: documents, extractions, terms
 ELD (Samsara first) ◄── OAuth (read-only) ──► Sync worker ─► stops/geofence events (minimal evidence)
                                                     ▼
                                   Dwell engine: load stops + terms + evidence → dwell_events
                                                     ▼
                       Claim builder ─► PDF packet ─► Approval queue (UI) ─► Email send (Resend)
                                                     ▼                         ▼
                                           claim state machine ◄── inbound replies ── brokers
                                                     ▼
                                Dashboard (billed / collected / written off by broker, shipper, lane)
```
Observability: Sentry (errors), uptime monitor, structured logs, job dashboard. Hosting: Vercel (web) + Supabase (DB, auth, storage, edge functions, cron), US region.

**Core data model (names indicative):** `orgs`, `users`, `memberships(role)`, `eld_connections(provider, encrypted_tokens, status)`, `vehicles`, `loads`, `stops(facility, geofence, appointment, tz)`, `documents`, `extractions(version, model, confidence, raw_json)`, `terms(free_time_hours, rate_per_hour, cap, layover, notice_rules, claim_deadline, source_clause, page)`, `evidence_events(arrival, departure, source)`, `dwell_events`, `claims`, `claim_events` (state transitions), `emails`, `brokers`, `broker_contacts`, `audit_log`. Every row carries `org_id`; RLS enforces it.

**Claim state machine:** `detected → drafted → in_review → approved → sent → acknowledged → (disputed | partially_paid | paid | written_off)`; each transition logged with actor and time.

---

## 3. Key design decisions

| Topic | Decision | Reason / risk |
|---|---|---|
| First ELD | **Samsara** (self-serve partner application, weekly review, sandbox) | Fastest legitimate path. Motive: apply to partner program in parallel; its API terms need written consent for distribution and bar derivative models from user data |
| Multi-ELD | Evaluate aggregators (Terminal, TruckerCloud and others) in Phase 4; get written quotes first | Per-vehicle fees were unverified; don't build before margins are known |
| Data minimisation | Pull location/stop data only around stops with an active load; store arrival/departure + evidence window; retention policy (e.g. 24 months, customer-deletable) | Privacy, cost, ELD partner terms |
| LLM use | Rate-con extraction (Haiku 5.5, schema-constrained JSON with clause quotes), fallback to Sonnet 5.5 on low confidence/scans; draft email text | Cost ≈ <$1/customer/month; accuracy gated by eval |
| LLM privacy | Confirm Anthropic data-use/retention terms for API traffic; list as a subprocessor in the DPA | Customer contracts are confidential |
| Dwell clock | Free time starts at **later of appointment time and arrival**, unless the contract says otherwise (extract the rule); handle early/late arrival, facility time zone, DST | Wrong clock = wrong claim |
| Geofences | Default radius per facility type; auto-learn from history; manual adjust; flag overlaps | Neighbouring facilities and yards cause false events |
| Claim delivery (MVP) | Send from a Dwell sending subdomain "on behalf of" carrier, Reply-To = carrier, CC carrier | Fast; later send via the carrier's own mailbox (OAuth) for deliverability/trust |
| Broker portals | Not automated in MVP; packet is downloadable for manual upload | Many brokers require portal/TMS submission; avoid integration sprawl |
| Real-time notice | Alert at threshold; draft "detention accruing" email for approval (auto-send is a later per-customer toggle) | Some brokers require same-day billing |
| Auth | Supabase Auth, email magic link/password, roles: owner, billing, dispatcher, viewer; MFA for owner | Tenant isolation + least privilege |

---

## 4. Phased plan

### Phase T0 — Prerequisites (Weeks 1–6, in parallel with validation)
- Submit Samsara and Motive partner applications (Day 1); request sandbox access; collect real sample data from audit participants (with consent).
- Collect and redact **100+ real rate-cons** (cover several brokers, scanned vs digital, multi-stop) — this is the eval corpus.
- Define the extraction schema and label ground truth by hand for 100 docs.
- `/eval-plan`: pre-register pass bars (see §6) and a cost cap before the first priced run.
- `/plan-eng-review` on this architecture; `/diagram` for flow diagrams; `/spec` for each MVP feature.
- Choose dev tooling (Git repo, GitHub Actions, environments), but create no production resources yet.
**Exit:** approved spec set, eval corpus labelled, ELD sandbox access (or an aggregator quote as backup).

### Phase T1 — Foundations (Weeks 7–8)
- Repo, CI (lint/typecheck/tests), three environments (dev/staging/prod), secrets management, migrations.
- Supabase project (US region), Auth, org/membership model, **RLS policies with automated cross-tenant tests**.
- Private storage buckets, signed URLs, virus-scan on uploads (basic), upload size/type limits.
- Design system (`/design-consultation` → `DESIGN.md`), app shell, error tracking, audit log.
- `/cso` threat model at the design stage; `/review` on every PR from here on.
**Exit:** a user can sign up, create an org, upload a PDF; tenancy tests green.

### Phase T2 — Core pipeline (Weeks 9–12)
1. **Rate-con intake:** per-org inbound address, upload UI, dedupe, PDF text extraction with OCR/vision fallback.
2. **Extraction:** schema-constrained output with confidence and quoted clause/page; "missing detention clause" detection; version every prompt and model.
3. **ELD sync (Samsara):** OAuth connect, vehicle list, stop/location evidence for active loads; token encryption and rotation; backoff and rate-limit handling.
4. **Load/stop matching:** map rate-con stops to ELD facilities; geocode; time zones; manual correction UI.
5. **Dwell engine:** computing dwell events with unit tests on fixtures (early arrival, late arrival, missing pings, multi-stop, DST, overlapping geofences, drop-and-hook).
6. `/qa` + `/review`; benchmark job latency (`/benchmark`).
**Exit (Gate G2):** eval pass bars met; dwell fixtures green; an internal end-to-end run on audit data.

### Phase T3 — Claims, approval, follow-up (Weeks 13–15)
- Claim packet PDF (evidence table, map image, quoted clause with page ref, rate math, POD/BOL references).
- Approval queue UI: diff-style view (draft vs evidence), edit, approve, reject, snooze; keyboard-first; <60 seconds per claim target.
- Email: Resend domain auth (SPF/DKIM/DMARC), templates with tone presets, bounce/complaint handling, inbound reply threading to claims.
- Follow-up scheduler (real-time notice → claim within 24–48 h → +3/+7/+14 days), pause/stop on reply, per-broker rules.
- Recovery dashboard: detected / claimed / collected / disputed / written-off, by broker, shipper, lane, with CSV export.
- Notifications (email only; SMS deferred).
**Exit:** first real claim sent for a design partner with their approval.

### Phase T4 — Pilot hardening (Months 4–5)
- Onboarding wizard (<30 min), health checks (ELD connected? last sync? rate-con inbox working?), in-app issue reporting.
- Admin console for you (impersonation with audit, job retries, replay a claim from evidence).
- Backups + restore drill; confirm Supabase backup/PITR plan fits your recovery needs; incident runbook (including partner-required reporting windows, e.g. 24 h under Motive terms).
- `/cso` full review; dependency scanning; secret scanning; rate limiting; security headers; data-deletion workflow.
- Observability: error budgets, alert routes to your phone, `/canary` checks after each deploy.
**Exit:** 3+ pilots live, zero cross-tenant incidents, restore drill passed.

### Phase T5 — Production readiness (Months 5–7)
Production gate checklist (all must be yes):
| Area | Check |
|---|---|
| Security | RLS tests green; tokens encrypted; no secrets in repo; MFA on owner; pen-test findings (if run) fixed; DPA + subprocessors list live |
| Reliability | Backups tested; staging mirrors prod; migrations reversible; job idempotency tested; alerting verified by injected failure |
| Quality | Extraction accuracy on eval ≥ bars; dwell math suite green; e2e claim flow green (`/qa`); no P1/P2 bugs open |
| Performance | Dashboard p95 and PDF generation within budget (`/benchmark`) |
| Ops | Runbooks: failed ELD sync, bad extraction, email bounce, customer data deletion, incident response; status page |
| Legal | ToS, privacy policy, MSA, DPA reviewed by counsel; insurance bound |
| Billing | Stripe subscriptions, tax settings, invoices, dunning, cancellation flow |
| Docs | Onboarding guide, FAQ, API/partner notes (`/document-release`, `/document-generate`) |
| Release | `/build-check` green → `/ship` → `/land-and-deploy` → `/canary` (only when you decide to ship) |
**Exit:** you can onboard a new customer without touching the database.

### Phase T6 — Scale (Months 7–12)
- Second ELD or aggregator; Motive via partner program if approved.
- Per-broker playbook features (templates, evidence priorities), built from claim outcomes you own — confirm data-use terms with counsel first.
- Adjacent accessorials (layover, TONU, lumper) re-using the extraction pipeline.
- Optional: send-via-customer-mailbox, broker portal assist, TMS export/CSV, public API for partners (`/plan-devex-review`).
- SOC 2 readiness only when a >100-truck prospect requires it.

---

## 5. Realistic timeline (solo, AI-assisted)

| Weeks | Work | Notes |
|---|---|---|
| 1–6 | T0 prerequisites + business validation | Little code; mostly specs, eval set, applications |
| 7–8 | T1 foundations | |
| 9–12 | T2 core pipeline | ELD approval timing is the main uncertainty |
| 13–15 | T3 claims/approval/follow-up | First real claim |
| 16–20 | T4 pilot hardening | Overlaps with pilots |
| 21–30 | T5 production readiness | Prod gate before scaling beyond pilots |
The old "4-week MVP" is plausible only as a demo; a pilot-ready MVP is ~8–10 weeks of build after validation.

---

## 6. Quality: extraction evals and testing

**Eval corpus:** 100+ labelled rate-cons (grow to 300), stratified: digital vs scanned, top brokers, multi-stop, unusual detention wording.
**Fields scored:** free-time hours, rate/hour, daily/total cap, start-of-clock rule, layover, TONU, notice requirement, claim deadline, required documents, stop list.
**Proposed pass bars (tune in `/eval-plan`):** ≥95% exact on free time and rate; ≥90% on cap/deadline/notice; ≥98% recall on "has detention clause?"; **0 silent high-confidence wrong values on critical fields** (low-confidence must route to human).
**Regression:** every prompt/model change re-runs the corpus; keep cost per run logged (target <$1 per full run on Haiku).
**Other tests:** unit (dwell math, clause rules), integration (ELD sandbox, email), e2e (Playwright: signup → ELD connect → rate-con → claim → approve → send), tenancy tests, load smoke tests for batch email parsing.

---

## 7. Security and compliance checklist
- Read-only ELD scopes; per-org encrypted OAuth tokens; revoke on disconnect.
- RLS everywhere; service role confined to workers; no raw SQL from client.
- Encryption in transit/at rest (Supabase defaults); signed URLs; PDF access logs.
- Data retention and deletion (customer- and partner-triggered); audit log of access.
- Email authenticity (SPF/DKIM/DMARC), abuse protection, rate limits.
- Secrets scanning, dependency updates, backups, restore drills.
- Privacy docs: CCPA-aware privacy policy, DPA, subprocessor list (Supabase, Vercel, Resend, Anthropic, Stripe, Sentry).
- No driver camera/CAN-bus data (as in your original PRD).
- Incident response plan and cyber/E&O insurance.

---

## 8. Cost control (tie to `Dwell_Budget_v2.xlsx`)
- Haiku 5.5 first, Sonnet 5.5 fallback; batch where latency doesn't matter (50% discount per pricing page); cache fixed prompt prefixes.
- Cap LLM spend per org/day; alert at thresholds.
- Free tiers until each paid tier is needed (Vercel Pro at M2, Supabase Pro at M3, Resend Pro at M5, Sentry Team at M6).
- `/runaway-stopper` and spend limits on agent/coding usage.

---

## 9. Solo-founder engineering workflow
1. `/spec` the feature → 2. `/plan-eng-review` (non-trivial) → 3. build → 4. `/review` → 5. `/qa` → 6. `/build-check` → 7. (when you decide) `/ship` → `/land-and-deploy` → `/canary` → 8. `/document-release` → 9. Friday `/retro` and `/learn`.
Keep a one-page "decisions log" and an incident log. Time-box: at most 2 days on any task before re-scoping.

## 10. Technical risk register
| Risk | Mitigation |
|---|---|
| ELD approval delays | Apply Day 1; get aggregator quote; use exported CSVs for audits meanwhile |
| API changes/rate limits (vendors may change limits/terms) | Abstraction layer per provider, contract tests, alerts |
| Extraction hallucination | Cited clauses, schema validation, human review, eval gate |
| Geofence false positives | Per-facility tuning, overlap warnings, manual override |
| Email deliverability | Domain authentication, warm-up, reputation monitoring |
| Vendor lock-in/outage | Export scripts, backups, simple architecture |
| Single-person bus factor | Runbooks, infra-as-code, documented decisions |
