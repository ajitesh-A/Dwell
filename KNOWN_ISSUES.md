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
- **Backend-in-root leftovers**: this session's uncommitted backend code
  (`src/domain/audit`, `src/domain/evals`, `src/evals`, root `package.json` /
  `src/index.ts` edits) remains in the working tree and will be removed with the
  backend scrap. `evals/` fixtures + scripts were committed and should be kept.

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