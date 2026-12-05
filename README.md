# Dwell — AI Detention Recovery Platform

Dwell detects and recovers uncollected detention charges for US trucking carriers
(10–100 power units). It reads rate confirmations, joins them to ELD dwell
evidence, rules detention deterministically against the contract, and drafts a
broker-ready claim that a **human approves before any email is sent**.

> **Status: planning → early build.** Per the Business Plan / Roadmap (Dec 2026),
> this repo is being stood up from planning to a pilot-ready MVP. No production
> accounts, integrations, or customer data exist yet.

## What's in this repo

| Area | Path | Notes |
|---|---|---|
| Detention engine | `src/domain/detention/` | Deterministic rules: free time, clock start, caps, rounding, DST/timezones, evidence flags. No LLM dependency. |
| Claim state machine | `src/domain/claims/` | Enforced lifecycle (draft → approved → sent → …), role guards, history. |
| AI extraction schema | `src/domain/extraction/` | Strict schema + validation gate: every value cited, low confidence → review, no fabricated clauses. |
| Economics / value model | `src/domain/economics/` | Customer ROI + Dwell unit economics, matching `Dwell_Budget_v2.xlsx › ValueModel`. |
| Database / RLS | `migrations/001_init.sql` | Postgres schema with org-level Row Level Security (tenant isolation). |
| Source of truth docs | `01_Business_Plan.md` … | The business, PRD, and budget this product is built against. |

## Principles

1. **Human-in-the-loop.** The system drafts; a person approves every outbound
   claim. No auto-send.
2. **Evidence first.** Every number in a claim traces to a timestamp and a quoted
   contract clause (with page).
3. **Deterministic money.** The math engine never guesses and never depends on the
   LLM; missing evidence → review, not invention.
4. **Tenant-isolated.** Every org is isolated by Postgres RLS.
5. **Minimal data.** Stop-level evidence only — no full GPS breadcrumbs.

## Commands

```bash
npm install
npm run typecheck   # TypeScript strict
npm test            # vitest suite
npm run build       # compile src -> dist
```

## Foundation status

Implemented and tested (all pure, credential-free logic):
- Detention engine fixture suite (early/late arrival, appointment windows, caps,
  minimum billable, half-hour rounding, missing evidence, provisional alerts,
  DST gap + fall-back).
- Claim lifecycle state machine with role/guard enforcement.
- Extraction schema + validation gate and missing-clause detection.
- Economics model reproducing the workbook base case.
- Postgres schema + RLS migrations.

Not yet implemented (needs live accounts/credentials):
- Supabase project, Next.js app shell, UI, Resend email, Samsara OAuth, Stripe.
See `IMPLEMENTATION_PLAN.md` for the sequence.

See `DECISIONS.md` for the decisions made and their rationale, and
`KNOWN_ISSUES.md` for open gaps.