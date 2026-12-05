# Dwell Frontend — Design & Build Plan

**Status:** proposed 2026-12-05 · **Applies to:** `web/` (Next.js 16, React 19, Tailwind 4)

Grounded in five loaded disciplines:

| Source | What it contributes |
|---|---|
| Vercel React Best Practices | server-first architecture, waterfall/bundle rules |
| Vercel Composition Patterns | component APIs without boolean-prop sprawl |
| Web Interface Guidelines | a11y, focus, forms, hydration, interaction rules |
| React View Transitions | motion that communicates structure, not decoration |
| Dataviz method | chart forms, computed color, hover, accessibility |

---

## 1. Principles (non-negotiable)

1. **Server-first.** Every page renders on the server from the data seam.
   Client JS exists only where a human interacts: approval actions, filters,
   forms. No client component fetches what a server component can pass down.
2. **One seam.** `src/lib/data.ts` remains the only data access point; DTOs in
   `src/lib/types.ts` are the backend contract (D-09). No screen imports fixtures.
3. **Human control is visible, not implied.** Approve/reject are explicit
   actions with required reasons and an undo window. Nothing sends. The UI says
   so where the user acts.
4. **Motion communicates structure.** Shared-element morphs for list→detail,
   fades for lateral tabs, skeletons for loading — and nothing for background
   refreshes. Everything collapses under `prefers-reduced-motion`.
5. **Color is computed.** Chart/status colors pass the palette validator on
   both surfaces before shipping; status is never color-alone (icon + label).

---

## 2. Audit of the current app (what the redesign fixes)

Findings against the Web Interface Guidelines, grouped:

**Theming & shell**
- `app/layout.tsx` — no `color-scheme` on `<html>` (native controls/scrollbars
  break in dark), no `<meta name="theme-color">`, no skip link.
- `globals.css` — no explicit `focus-visible` ring (relies on UA default);
  buttons lack `touch-action: manipulation`; no reduced-motion block.

**Navigation & state**
- `components/Nav.tsx` — active link not exposed to AT (`aria-current="page"`).
- `app/approvals/ApprovalQueue.tsx` — tabs are `useState`; not deep-linkable
  (guideline: URL reflects state). Tab buttons lack `role=tablist`/`aria-selected`.

**Interaction & feedback**
- Reject flow: disabled button + hint, but no inline error anchored to the
  field; no undo window for a destructive-feeling action.
- "Approved this session" badge — not announced (`aria-live="polite"` missing).
- Numbers render via hand-rolled formatters; number columns lack
  `font-variant-numeric: tabular-nums`.

**Copy**
- Button labels sentence-case ("Approve claim") — guideline is Title Case;
  several strings use "—" spacing inconsistencies.

**What already passes**
- UTC-pinned `Intl.DateTimeFormat` (hydration-safe) · status badges carry text
  labels (not color-alone) · semantic tables/labels/empty states · lint/build
  clean · single data seam.

---

## 3. Design system

### Tokens (CSS custom properties on `:root`, dark overrides via media query)

Existing token set stays. Additions:

- `html { color-scheme: light dark; }` (or explicit per theme) + `<meta name="theme-color">` for both schemes.
- Focus ring token: `--ring: var(--accent)`; every interactive class gets
  `focus-visible: outline-2 outline-offset-2 outline-[var(--ring)]`.
- `--font-nums` utility → `font-variant-numeric: tabular-nums` applied to all
  money/minute/date columns and KPI values.
- Motion tokens: `--duration-fast: 150ms; --duration-page: 300ms;`
  `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`.
- Spacing scale = Tailwind default; card radius 14px (current), controls 8px.

### Typography

- Keep Geist. All numerals in data contexts use tabular-nums.
- Headings: `text-wrap: balance`. Body ≥ 14px; muted text ≥ AA on both surfaces.
- Copy rules: Title Case buttons ("Approve Claim", "Reject Claim"), `…` for
  ellipses, curly quotes in prose, numerals for counts.

### Formatters

`format.ts` switches money/number formatting to `Intl.NumberFormat("en-US", {style:"currency", currency:"USD"})` / group formatting, keeping UTC-pinned `Intl.DateTimeFormat`. Module-level formatter instances (hoisted, per `server-hoist-static-io`).

---

## 4. Component architecture (composition patterns)

**Kit primitives** — each one job, explicit variants (no boolean modes):

| Component | Variants / API |
|---|---|
| `Badge` | `BadgeSuccess`, `BadgeWarning`, `BadgeDanger`, `BadgeAccent`, `Badge` (neutral) |
| `Card` | plain container + `CardHeader` (compound) |
| `KpiTile` | `{label, value, sub}` — stat tile, hero number styling |
| `DataTable` | compound: `DataTable`, `Th`, `Td` with tabular-nums baked in |
| `EmptyState` | `{title, hint, action?}` — every list state renders one |
| `PageHeader` | `{title, sub, actions?}` |
| `UndoToast` | `aria-live="polite"`, 5s undo window |

**State ownership map**

| State | Where |
|---|---|
| All page data | Server components via `data.ts` |
| Tabs, filters, pagination | **URL search params** (links, not state) |
| Approve/reject/undo | Small client island (`ClaimActions`) per card using `useOptimistic` + `useTransition`; later the same island calls a server action |
| Reject reason draft | Local to the island; inline error + focus on first error |

Tabs become links (`/approvals?tab=attention`), so tab content is
server-rendered and deep-linkable — this deletes most of `ApprovalQueue`'s
client state (composition over state).

**React 19 notes:** no `forwardRef`; `use()` where context is needed; islands
stay small and serializable props only (`server-serialization`).

---

## 5. Information architecture & routes

```
/                    Recovery overview (dashboard)
/approvals           Queue · ?tab=queue|attention|decided
/approvals/[id]      Claim detail (evidence ledger, clause, math, history)
/documents           Rate-con inbox · ?status=&format=&broker=
/documents/[id]      Document detail: full extraction with quotes/pages
/brokers             Broker list → /brokers/[name] (claims, dwell, tone later)
/facilities          Facility list → /facilities/[name]
/settings            Org, brokers, integrations (read-only preview)
```

- Every list row links to a detail route (real `<Link>`, Cmd-click safe).
- Detail pages get `loading.tsx` skeleton (Suspense reveal target).
- `not-found.tsx` for bad ids.

---

## 6. Motion spec (view transitions)

`default="none"` everywhere; animations only where a pattern applies:

| Pattern | Where | Implementation |
|---|---|---|
| Shared element (1) | Claim row → claim detail | `name={claim-${id}}` on the row's load-ref block and the detail header; `share="morph"` |
| Suspense reveal (2) | Detail data loading | `<Suspense>` fallback skeleton ↔ content: `exit="fade-out"` / `enter="fade-in"` |
| List identity (3) | Queue cards on approve/reject | per-item `key` in bare `<ViewTransition>` (update morphs neighbors) |
| State change (4) | Reject panel / undo toast | `enter`/`exit` fade-slide, string props |
| Route change (5) | Sidebar navigation | **No directional slide** — lateral nav gets at most a bare fade; `nav-forward/back` types only if a real hierarchy emerges (e.g., approvals→detail is covered by the shared morph instead) |

Reduced-motion CSS from the skill's recipes goes in `globals.css`; all VTs
resolve to no-op under `prefers-reduced-motion`.

---

## 7. Dataviz spec (dashboard)

Forms chosen by data job — most Dwell numbers are **not charts**:

| Data | Form |
|---|---|
| Detected / Claimed / Collected | KPI stat tiles (hero numbers, tabular-nums) |
| Capture rate | Single stat tile with one-line context, no gauge |
| Detected by broker | Horizontal bar, **single hue** (one measure = one series) |
| Dwell by facility | Table (identity + 2 measures — a table beats a chart) |
| Weekly detected trend (later, once real time series exist) | Line, 2px, crosshair + tooltip |

Mark & interaction rules: thin bars with 4px rounded data ends, direct value
labels on ends (never a label on every bar of long sets — broker counts are
small, so all-labeled is correct), hover tooltip per bar with hit target ≥ bar
height, filters in one row above.

**Color (computed, not eyeballed):** single-series accent `#2563eb` (light) /
`#3b82f6` (dark) — **validator: ALL CHECKS PASS** on both modes (lightness band,
chroma ≥ 0.1, contrast ≥ 3:1; CVD/normal-vision n/a at one slot). Re-run the
validator against the real dark surface `#111827` during implementation, and
before adding any second series pull the categorical order from the dataviz
reference palette and validate again. Status colors (success/warning/danger)
are reserved for state — never reused as series colors. Text wears text tokens;
a colored mark beside the number carries identity.

---

## 8. Performance plan

- Server Components by default; client islands limited to: `Nav` (needs
  pathname), `ClaimActions`, filter controls that need immediate feedback.
- `Promise.all` for independent getters in pages (already done); when real
  fetches land: `React.cache()` per-request dedup inside `data.ts` — the seam
  makes this a one-file change.
- No barrel files; direct imports from `lib/*`.
- No third-party scripts today; anything later loads after hydration.
- Virtualize only if a list can exceed ~50 rows (document inbox at 100+ docs →
  `content-visibility: auto` first, a real virtualizer only if measured slow).
- No layout reads in render; controlled inputs in islands only where cheap.

---

## 9. Accessibility checklist (applies to every increment)

- Skip link to `<main>`; hierarchical h1→h2; `aria-current="page"` in nav.
- Every icon-only control gets `aria-label`; decorative icons `aria-hidden`.
- `role=tablist` semantics or plain links for tabs (links chosen — cleaner AT).
- Async state changes (approve/reject/undo, queue counts) announced via
  `aria-live="polite"` region.
- Visible `:focus-visible` rings everywhere; sticky header never covers focus.
- Destructive actions: reject gets reason + inline error + undo window.
- Dark mode: `color-scheme` set; native controls explicit colors.
- Long broker/facility names: `min-w-0` + `truncate` in flex rows.

---

## 10. Build order (small, verifiable increments)

Each increment ends with: `npm run build && npm run test && npm run lint` green
+ a `/web-design-guidelines` review pass on the touched files.

- **B1 — Foundations:** theming fixes (color-scheme, theme-color, focus rings,
  tabular-nums, reduced-motion, skip link, aria-current, Intl formatters).
- **B2 — Component kit:** Badge/Card/KpiTile/DataTable/EmptyState/PageHeader/
  UndoToast per §4; refactor existing pages onto the kit.
- **B3 — Routes & URL state:** approvals tabs → search params; `/approvals/[id]`,
  `/documents/[id]`, `/brokers`, `/facilities`; loading + not-found.
- **B4 — Motion:** view transitions per §6 (+ reduced-motion CSS).
- **B5 — Dataviz:** broker bar chart + tooltip per §7; re-validate palette on
  real surfaces.
- **B6 — Queue interactions:** optimistic approve/reject islands, undo window,
  aria-live queue counts, focus management.

Deferred until the backend lands: auth screens, real-time refresh/SWR,
server actions replacing fixture mutations.

---

## 11. Out of scope

Auth flows, real backend wiring (co-founder's workstream), PDF claim-packet
rendering, virtualization beyond the threshold above, any auto-send UI.
