# Dwell — Known Issues & Gaps

Tracking open engineering and dependency gaps. Not a defect list — many are
explicitly gated on external credentials/approval.

## Code-level
- **Dwell-event persistence not yet wired**: the engine returns a
  `DetentionResult`; the adapter that maps it into a `dwell_events` row (matching
  engine fields → columns) is still to be written in the app layer.
- **Per-day cap is applied by `applyDailyCap()` at the aggregate level**, not
  inside single-stop `computeDetention`. The dashboard/claim builder must group
  stops by facility + facility-local day before applying `capPerDayCents`.
- **`clockStartRule = "departureFromLineup"`** is not disambiguated from arrival
  evidence; callers should supply lineup-release evidence or it routes to review.
- **Ambiguity window detection** relies on Luxon offset deltas over ±3h; correct
  for the supported US zones + UTC, but untested for unusual zones (e.g. Lord
  Howe). Restrict `facilities.tz` to `SUPPORTED_TZS` until needed.

## Dependency / credential gaps (blockers, not code defects)
- **Supabase project + env**: RLS migrations written but not applied/tested against
  a live Postgres. Cross-tenant integration tests need a real instance.
- **Anthropic key**: extraction adapter is provider-abstracted; no live calls yet.
- **Resend**: outbound/inbound email + follow-up scheduler not implemented.
- **Samsara**: partner application + sandbox pending (Business Roadmap Day 1).
- **Labelled eval corpus**: ≥100 real rate-cons needed per the roadmap; the
  validation gate (95% critical-field accuracy) can only be proven on real data.
- **Next.js app shell / UI**: not started (see DECISIONS.md D-01).

## Non-goals carried into MVP (documented, not silently added)
Automated broker-portal submission, auto-send without approval, TMS replacement,
driver app, SMS, customer-mailbox sending, LTL/drayage (Business Plan §5, PRD §4).