# Dwell — frontend

Next.js + Tailwind frontend for Dwell, the AI detention recovery platform.
**This app is frontend-only**: it renders from clearly-marked dev fixture data
(`src/lib/fixtures.ts`) and makes no backend calls. The backend is owned by the
co-founder (see `../DECISIONS.md` D-09) and plugs in at exactly one place:
`src/lib/data.ts`. The DTO shapes it must satisfy live in `src/lib/types.ts`.

## Human control, by design

No screen sends anything to anyone. The approval queue is a local, explicit
human review of claim drafts — in production, sending an approved claim to a
broker is a separate, confirmed step handled by the backend.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run test     # unit tests (metrics, formatters)
npm run smoke    # headless-Chrome UI smoke test (build + start must be running)
```

`npm run smoke` drives the real app in headless Chrome (via CDP, no Playwright
dependency): every route must render, approve → undo and reject → confirm must
work, tabs must update the URL, and no route may overflow horizontally at
390px. It checks light/dark rendering too. Set `SMOKE_OUT=./screens` to also
save screenshots, `CHROME_PATH` to point at a browser, or `BASE_URL` to target
another host. Run it against `next start`, not `next dev`.

## Screens

- `/` — marketing home: product story, how it works, sample pilot figures (animated count-ups).
- `/dashboard` — recovery overview: Detected / Claimed / Collected / Capture rate, by broker and facility.
- `/approvals` — the approval queue: pending claims (approve / reject with required reason), stops needing attention, decided claims. Tabs are URL state (`?tab=`).
- `/approvals/[id]` — claim detail: evidence ledger, contract clause, amount math.
- `/documents` — rate-cons: extraction status, cited terms, no-clause warnings.
- `/documents/[id]` — document detail: extraction with its quoted clause and page.
- `/brokers`, `/brokers/[name]` — broker rollups and their claims.
- `/facilities`, `/facilities/[name]` — facility dwell and its claims.
- `/drivers`, `/drivers/[name]` — dwell analytics by driver, with per-driver claim history.
- `/admin` — org plan, members and roles (read-only skeleton for the accounts system).
- `/signin`, `/signup` — accounts skeleton; forms validate locally and submit nowhere.
- `/legal/terms`, `/legal/privacy` — draft templates with placeholders; flagged for counsel review.
- `/settings` — read-only preview of org, brokers, integrations.

All data is fixture data; every page carries a "Dev preview" badge so nobody
mistakes it for production.
