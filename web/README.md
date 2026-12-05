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
npm run test     # unit tests (metrics, formatters)
```

## Screens

- `/` — recovery overview: Detected / Claimed / Collected / Capture rate, by broker and facility.
- `/approvals` — the approval queue: pending claims (approve / reject with required reason), stops needing attention, decided claims. Tabs are URL state (`?tab=`).
- `/approvals/[id]` — claim detail: evidence ledger, contract clause, amount math.
- `/documents` — rate-cons: extraction status, cited terms, no-clause warnings.
- `/documents/[id]` — document detail: extraction with its quoted clause and page.
- `/brokers`, `/brokers/[name]` — broker rollups and their claims.
- `/facilities`, `/facilities/[name]` — facility dwell and its claims.
- `/settings` — read-only preview of org, brokers, integrations.

All data is fixture data; every page carries a "Dev preview" badge so nobody
mistakes it for production.
