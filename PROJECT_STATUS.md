# Dwell — Project Status

**Updated:** 2026-12-05

## One line
Early build of the pilot-ready MVP has begun; the credential-free **domain core
is implemented and fully tested**, and the tenant-isolated database schema + RLS
is written. Cloud wiring awaits accounts/credentials.

## What works now (tested)
- ⚙️ **Detention engine** — 20/20 fixtures: early/late arrival, appointment
  windows, free time, per-stop/day caps, minimum billable, minute/half-hour/whole-
  dollar rounding, missing evidence → review, provisional (as-of) alerts, DST
  fall-back + gap detection across timezones. Deterministic; no LLM.
- ⚙️ **Claim state machine** — draft→pending→approved→sent→(acknowledged/
  disputed/paid/written_off) with role guards (owner/billing only approve/send/
  record) and enforced transitions. History retained.
- ⚙️ **AI extraction validation** — strict zod schema, every value must cite a
  quote+page, `hasDetentionClause` gate, low-confidence ⇒ `needs_review`,
  model/prompt versioning. No fabricated clauses pass.
- ⚙️ **Economics / value model** — reproduces workbook base case
  (≈$1,911/mo incremental, 2.39x ROI) + breakeven qualification + unit economics.
- 🗄️ **DB schema + RLS** — `migrations/001_init.sql`: orgs, memberships(role),
  eld_connections (encrypted tokens), brokers, loads/stops/facilities, documents,
  extractions, evidence_events, dwell_events, claims, claim_events, emails,
  audit_log — all tenant-isolated via `is_member(org_id)`; claims writes require
  owner/billing at RLS.

## What's next
1. Stand up **Supabase** (apply migrations, run cross-tenant RLS tests).
2. **Next.js app shell + design system**, then the **approval queue** (the
   highest-value UI).
3. Provider adapters: **Anthropic extraction**, **Resend email**, **Samsara ELD**
   (with `fixture` provider for dev until sandbox).
4. DB→domain wiring: map engine results to `dwell_events` / `claims`.

## Externally blocked
Supabase/Resend/Anthropic/Samsara accounts, Samsara partner approval, live rate-con
eval corpus, dealer/founder go decision on production. See DECISIONS.md + KNOWN_ISSUES.md.

## Dashboard / evidence trail
- `IMPLEMENTATION_PLAN.md` — phase-by-phase status.
- `DECISIONS.md` — decisions + conflict resolutions.
- `KNOWN_ISSUES.md` — gaps and blockers.
- `01_Business_Plan.md`, `02_Business_Roadmap.md`, `03_Technical_Roadmap.md`,
  `04_PRD.md`, `Dwell_Budget_v2.*` — the source of truth and targets.