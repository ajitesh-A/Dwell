# Dwell — Known Issues & Gaps

Tracking open engineering and dependency gaps. Not a defect list — many are
explicitly gated on external credentials/approval. Backend items are now the
co-founder's workstream (D-09); listed here for visibility, not ownership.

## Frontend (this workstream)
- **All data is dev fixture data.** Every screen renders from typed DTOs in
  `web/src/lib/`; nothing calls a backend. Real data arrives when the
  co-founder's backend satisfies the DTO seam.
- **Approvals are local-only by design**: approve/reject updates UI state and
  nothing is ever sent to a broker from the UI. Outbound sending is a backend
  concern gated on human approval.
- **Backend code removed from this repo** (commit after `3bbeca9`): `src/`,
  `migrations/`, root TypeScript configs, root `package.json` and the
  backend-only eval scripts are gone; the old domain core survives in git
  history (commits ≤ 96e2d70). `evals/` corpus fixtures + docs were kept as
  assets for the co-founder's rebuild.
- **Tab counts are server-rendered and don't follow local optimistic edits.**
  Approving a claim removes its card immediately (with undo), but the "Queue 3"
  chip keeps the server count until the next load. Correct once the backend
  owns claim state; cosmetic until then.
- **Unknown detail ids answer HTTP 200 with the Not-found UI.** With
  `cacheComponents` (Partial Prerender) every route streams a prerendered shell
  before the page body resolves, so the status line is committed as 200 before
  `notFound()` can run. `instant = false` and `dynamic = "force-dynamic"` do not
  change this (`dynamic` is rejected outright when `cacheComponents` is on).
  Users see the correct "Not found" screen and `noindex`; a real 404 status
  needs the backend/edge layer to validate ids before the app shell streams.

## Backend (co-owner's workstream — visibility only)
- **Backend scrap + restart** in progress per COMMS.md; earlier domain core
  exists only in git history (commits ≤ 96e2d70) and uncommitted working tree.
- Supabase/RLS, Anthropic extraction, Resend, Samsara adapters — all with the
  backend owner now.
- **Labelled eval corpus**: ≥100 real rate-cons still needed for Gate G2; the
  committed `evals/` workflow is the labeling harness.

## Non-goals carried into MVP (documented, not silently added)
Automated broker-portal submission, auto-send without approval, TMS replacement,
driver app, SMS, customer-mailbox sending, LTL/drayage (Business Plan §5, PRD §4).