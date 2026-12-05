# Dwell — Implementation Plan & Status

Source of truth: `03_Technical_Roadmap.md` (phases T0–T6) and `04_PRD.md`.
This file records what is built and what is next; it is updated as work progresses.

## Legend
- ✅ done & tested
- 🟡 scaffolded / partial
- ⛔ blocked on external credential or approval (not a code gap)

## Phase 0 — Foundations (in progress)
- ✅ Repo init: TS strict, vitest, npm scripts, `.gitignore`
- ✅ Detention engine + fixture suite
- ✅ Claim state machine + role guards
- ✅ Extraction schema + validation gate
- ✅ Economics / value model
- ✅ Postgres migrations + RLS (`migrations/001_init.sql`)
- 🟡 CI (`.github/workflows/ci.yml`)
- ⛔ Supabase project / env vars (need accounts) — see DECISIONS.md

## Phase 1 — Core application
- ⛔ Supabase Auth + org/membership/roles wiring (needs Supabase project)
- ⛔ RLS integration tests + cross-tenant tests (needs a real Postgres)
- 🟡 RLS policy SQL written; test harness not yet runnable here
- ⛔ Next.js app shell, navigation, design system

## Phase 2 — Rate cons & AI
- ✅ Extraction schema, citation model, validation gate
- ✅ Missing-detention-clause detection
- 🟡 Prompt/schema version tracking modeled in schema (`modelVersion`/`promptVersion`)
- ⛔ PDF/email ingestion, storage, background jobs (needs Supabase/Resend)
- ⛔ Labelled evaluation corpus (≥100 rate-cons, per Business Roadmap weeks 1–6)
- ⛔ Real Claude Haiku/Sonnet adapter (needs Anthropic key; provider-abstracted)

## Phase 3 — ELD & detention
- ✅ Detention engine (timezones, DST, missing evidence, provisional alerts)
- 🟡 Need: dwell-event persistence mapping engine result -> `dwell_events` row
- ⛔ Samsara adapter (needs partner approval + sandbox). `eld_provider_t` includes `fixture` for dev.
- ⛔ Load/stop matching + facility geofences + manual correction UI

## Phase 4 — Claims workflow
- ✅ Claim state machine (draft→…→paid/written_off), approval + send guards
- 🟡 Claim builder assembles engine result + extraction into a claim row
- ⛔ PDF claim packet rendering
- ⛔ Approval queue UI (<60s/claim target)
- ⛔ Resend outbound/inbound + follow-up scheduler

## Phase 5 — Recovery dashboard
- 🟡 Definitions documented (Detected/Claimed/Collected/Written-off) — see 04_PRD §Dashboard
- ⛔ Real DB-backed metrics + breakdowns + CSV export

## Phase 6 — Production readiness
- ⛔ Security review, monitoring, backups, deployment (blocked on founder go decision)

---

## Current milestone (this session)
1. ✅ Delivered the **pure domain core** (detention, claims, extraction, economics) —
   the parts that are credential-free and must be correct before any customer sees
   output. All tests green; TypeScript strict clean.
2. ✅ Wrote the tenant-isolated DB schema + RLS for the full data model.
3. ⛔ Next: stand up Supabase + Next.js and wire the adapters (see DECISIONS.md).