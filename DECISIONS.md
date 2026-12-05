# Dwell — Decisions Log

Reversible engineering and product decisions, with rationale. Financial/business
targets are never changed silently — see the conflict notes below.

## 2026-12-05 — Decisions made this session

### D-01 Build the domain core before the UI/backend wiring
The detention engine, claim state machine, extraction schema, and economics
model are pure, credential-free logic. They were built and tested first because
(a) they are the product's brain and must not be mocked, and (b) they need no
external accounts, so the work is real and verifiable now. Cloud wiring
(Supabase, Next.js, Resend, Samsara, Anthropic) is deliberately left for when
credentials exist — building a fake UI/auth now would violate the "no mocks as
production" rule.

### D-02 Money is integer cents; durations integer minutes; instants epoch ms
Avoids float errors in financial math. Rounding is explicit per contract.

### D-03 Default clock start = later of appointment and arrival
Per PRD §7. Any contract rule overrides it. Early arrival waits for the
appointment; late arrival bills from arrival.

### D-04 Never silently guess evidence
Missing arrival/departure, an unresolvable or ambiguous appointment (DST gap),
or a missing rate/free-time all push a stop to `needs_review`. A provisional
amount (for the real-time alert) is marked `isProvisional` and can never be a
final claim. Luxon's silent offset-picking for DST gaps is explicitly detected.

### D-05 Extraction output is validated before use
A value without a supporting quote+page is `uncited` and blocks `ready_for_use`
even if structural parsing succeeds. `hasDetentionClause` gates everything: no
clause ⇒ no claim draft. This is the tripwire against fabricated clauses.

### D-06 Tenancy enforced first at Postgres RLS, not the UI
`memberships` + `is_member(org_id)` policies isolate every row; claims writes
additionally require `owner`/`billing` role at RLS. The app layer must also
enforce, but RLS is the backstop.

### D-07 First ELD is Samsara (not Motive)
Motive's API terms require written consent to distribute an app and bar
derivative models from user data (Business Plan §2/§9). Samsara is
self-serve-partner first. Dev uses a `fixture` provider adapter.

### D-08 ELD per-vehicle data cost stays a configurable placeholder (~$1/truck/mo)
Both the workbook Reconciliation and Business Plan §6.3 use a placeholder pending
aggregator quotes. It is **not** hardcoded; `computeUnitEconomics` takes it as
input, and gross margin is recomputed against the current assumption.

### D-09 (2026-12-05, founder) Split: frontend-only here; backend scrapped and rebuilt by co-founder
The founder directed this workstream to focus 100% on the frontend; the
co-founder owns the backend and will **scrap and restart it** (message posted to
COMMS.md). Consequences:
- The earlier domain core (detention engine, claims, extraction, economics,
  migrations) is abandoned, not defended. Nothing more is built on it.
- `evals/` corpus fixtures + READMEs + labelling scripts were committed as
  founder-approved validation assets; the co-founder was asked to keep them.
- The frontend lives in `web/` (Next.js + Tailwind) and talks only to
  **typed DTOs fed by clearly-separated dev fixture data** — no backend calls —
  so any backend drops in behind one data-access seam.
- Human control carries over unchanged: the UI never auto-sends anything and
  every approval is an explicit human action.

## Conflicts identified & resolved
- **ELD data cost** (flagged in the source): Reconciliation sheet and Business
  Plan agree on placeholder $1/truck/mo. No hard conflict; documented, not changed.
- **Original-deck numbers rejected by v2** (e.g., $80K MRR, $1,499 flat price,
  FMC "tailwind"): v2 docs supersede the old deck; the repo uses v2 targets.
  The economics module reflects v2 (tiers $349/$799/$1,499, ~$20/truck).
- **Motive vs Samsara first**: Samsara-first (see D-07).

## Open decisions (need founder)
- Entity structure + domains + Stripe entity (Business Plan §9) — not a code task.
- Aggregator ELD quote before final pricing/margin.
- Approval to stand up real Supabase/Resend/Samsara/Anthropic accounts.