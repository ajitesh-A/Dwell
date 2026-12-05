# Dwell — Project Status

**Updated:** 2026-12-05

## One line
Per the founder: this workstream is **frontend-only** (Next.js + Tailwind in
`web/`, dev fixture data, no backend calls). The backend is handed to the
co-founder, who is scrapping and rebuilding it — see DECISIONS.md D-09 and the
COMMS.md handoff message.

## What works now
- 🖥️ **Frontend app (`web/`)** — Next.js 16 + Tailwind 4, server-first with dev
  fixture data behind one typed seam (`web/src/lib/data.ts`). Marketing home,
  recovery dashboard (KPI tiles, broker bar chart with table view, facility
  table), driver analytics (dwell by driver, per-driver detail with claims and
  stops needing attention), deep-linkable approval tabs (queue / needs
  attention / decided), claim detail with evidence ledger + cited contract
  clause, rate-con inbox and document detail with cited extraction, broker and
  facility rollups + detail pages, admin (org, members, roles), sign-in/sign-up
  skeleton, Terms/Privacy drafts, settings. Approve/reject (reason required to
  reject) happens optimistically with a 5s undo window; nothing in it sends
  anything anywhere — approvals are local, human actions by design.
- 🎛️ **Design foundation** — founded on the five brand colors (#1D3A4D teal,
  #6A2153 plum, #B4A7AF mauve, #F5E2DE blush, #EAEAEA gray) with derived
  light/dark tokens; Inter body + Space Grotesk display via `next/font`;
  staggered entrance/hover motion, skeleton shimmer, view transitions
  (shared-element morph, tab fades, list identity); component kit (`Badge`,
  `Card`, `DataTable`, `KpiTile`, `PageHeader`, `EmptyState`, `UndoToast`,
  `BarList`, charts) with reduced-motion no-ops.
- 🧪 **UI smoke harness** — `npm run smoke` drives the production build in
  headless Chrome over raw CDP (no Playwright): every route renders, approve →
  undo, reject validation, tab state, sign-in validation, 390px overflow, dark
  mode. 49 checks.
- 📦 **Validation assets** — `evals/` corpus fixtures + labelling workflow docs
  committed; the co-founder was asked to keep these when rebuilding the backend.
- 🗄️ **Backend** — being scrapped and rebuilt by the co-founder (not this
  workstream). All backend code has been removed from the working tree; the old
  domain core remains in git history only. CI now runs the `web/` checks.

## What's next (frontend)
1. Swap the fixture data module for the co-founder's backend once the DTO
   contract is frozen; nothing else should need to change.
2. Settings is still a placeholder — real broker/facility/integration editing
   waits on the backend's write APIs.
3. Browser QA pass (Safari 18.2 / Firefox 144 view-transition fallbacks,
   mobile widths) before any pilot demo.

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
