# Dwell — AI Detention Recovery Platform

Dwell detects and recovers uncollected detention charges for US trucking carriers
(10–100 power units). It reads rate confirmations, joins them to ELD dwell
evidence, rules detention deterministically against the contract, and drafts a
broker-ready claim that a **human approves before any email is sent**.

> **Status: frontend build.** Per the founder's decision (D-09), the backend is
> the co-founder's workstream and is being scrapped and rebuilt from scratch.
> This repository currently contains the **frontend only**, running on typed
> fixture data. No production accounts, integrations, or customer data exist yet.

## What's in this repo

| Area | Path | Notes |
|---|---|---|
| Frontend app | `web/` | Next.js 16 + React 19 + Tailwind 4. Dashboard, approvals, rate-con inbox, brokers, facilities, settings. See `web/README.md` and `web/DESIGN.md`. |
| Data contract | `web/src/lib/types.ts` | The DTO seam the co-founder's backend has to satisfy. |
| Eval corpus assets | `evals/` | Labelled rate-con fixtures + corpus docs. The backend owner keeps these when rebuilding extraction. |
| Source of truth docs | `01_Business_Plan.md` … | The business, PRD, and budget this product is built against. |

## Principles

1. **Human-in-the-loop.** The system drafts; a person approves every outbound
   claim. No auto-send.
2. **Evidence first.** Every number in a claim traces to a timestamp and a quoted
   contract clause (with page).
3. **Deterministic money.** The math engine never guesses and never depends on the
   LLM; missing evidence → review, not invention.
4. **Tenant-isolated.** Every org is isolated at the database layer (backend).
5. **Minimal data.** Stop-level evidence only — no full GPS breadcrumbs.

## Commands

All commands run from `web/`:

```bash
cd web
npm install
npm run dev         # local dev server
npm run build       # production build
npm start           # serve the production build
npm test            # vitest suite
npm run lint        # eslint
```

See `DECISIONS.md` for the decisions made and their rationale, and
`KNOWN_ISSUES.md` for open gaps.
