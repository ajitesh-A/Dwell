# Dwell — Implementation Plan & Status

Source of truth: `03_Technical_Roadmap.md` (phases T0–T6) and `04_PRD.md`.
This file records what is built and what is next; it is updated as work progresses.

**2026-12-05 pivot (D-09):** this workstream is frontend-only. The backend is
scrapped and rebuilt by the co-founder; phases below are re-scoped accordingly —
backend items are now the co-founder's, not tracked here.

## Legend
- ✅ done
- 🟡 scaffolded / partial
- ⛔ not this workstream (backend — co-founder) or blocked externally

## Frontend (this workstream)
- ✅ Validation assets committed (`evals/` corpus fixtures + READMEs + scripts)
- 🟡 Next.js + Tailwind app in `web/`: shell, dev fixture data, DTO seam
- 🟡 Approval queue (deepest screen; review → approve/reject; nothing sends)
- 🟡 Recovery dashboard (Detected/Claimed/Collected/Written-off)
- 🟡 Rate-con inbox (documents, extraction status, missing-clause alerts)
- ⛔ Settings deep-detail (brokers/facilities/integrations) — after the above
- Next: deepen approval queue evidence panel + flows, then dashboard breakdowns

## Backend (co-founder's workstream — reference only)
- ⛔ Scrap and restart the backend (src/, migrations/) — posted to COMMS.md
- ⛔ Supabase Auth/DB + RLS tests, extraction adapter, Resend, Samsara
- ⛔ Contract to satisfy: the DTO shapes in `web/src/lib/` (one data-access seam)

---

## Current milestone (this session)
1. ✅ Handed the backend off with a comms message (scrap + restart).
2. ✅ Committed the validation assets the co-founder should keep.
3. 🟡 Building the frontend: shell + fixtures + approval queue first (highest
   value per the PRD), then dashboard, then rate-con inbox.