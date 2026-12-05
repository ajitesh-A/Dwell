# Dwell — Project Status

**Updated:** 2026-12-05

## One line
Per the founder: this workstream is **frontend-only** (Next.js + Tailwind in
`web/`, dev fixture data, no backend calls). The backend is handed to the
co-founder, who is scrapping and rebuilding it — see DECISIONS.md D-09 and the
COMMS.md handoff message.

## What works now
- 🖥️ **Frontend app (`web/`)** — Next.js + Tailwind shell with dev fixture data:
  recovery dashboard, approval queue, rate-con inbox, settings. The approval
  queue is the deepest screen (review → approve/reject with reason), and nothing
  in it sends anything anywhere — approvals are local, human actions by design.
- 📦 **Validation assets** — `evals/` corpus fixtures + labelling workflow docs
  committed; the co-founder was asked to keep these when rebuilding the backend.
- 🗄️ **Backend** — being scrapped and rebuilt by the co-founder (not this
  workstream). The old domain core from earlier commits remains in git history
  only; the working-tree leftovers will be removed with the scrap.

## What's next (frontend)
1. Deepen the approval queue (evidence panel, editable amounts, approve/reject
   flows, keyboard-first review).
2. Recovery dashboard: Detected / Claimed / Collected / Written-off with broker
   and facility breakdowns.
3. Rate-con inbox: document list, extraction status, missing-clause alerts.
4. Settings: brokers, facilities, integrations placeholders.

## How the backend plugs in
Every screen renders from TypeScript DTOs in `web/src/lib/` fed by fixture data.
The co-founder's backend only has to satisfy those DTO shapes behind one
data-access module.

## Externally blocked
Nothing frontend-blocking. Backend accounts (Supabase/Resend/Anthropic/Samsara)
are the co-founder's workstream now.

## Dashboard / evidence trail
- `IMPLEMENTATION_PLAN.md` — phase-by-phase status.
- `DECISIONS.md` — decisions + conflict resolutions (D-09 = the pivot).
- `KNOWN_ISSUES.md` — gaps and blockers.
- `01_Business_Plan.md`, `02_Business_Roadmap.md`, `03_Technical_Roadmap.md`,
  `04_PRD.md`, `Dwell_Budget_v2.*` — the source of truth and targets.
