# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user: the operator of a small US trucking carrier (10–100 power units) — an owner or dispatch lead who watches margins per load and currently loses detention revenue they are contractually owed because recovering it is manual, slow, and easy to abandon. Secondary: dispatchers who work the claim queue, and viewers (bookkeeping) who only read.

## Product Purpose

Dwell finds and recovers driver detention revenue. It reads rate confirmations, extracts detention terms with citations, detects dwell from ELD/geofence evidence, computes a draft claim with a deterministic engine, and queues it for human approval. Success: more contractually-owed detention dollars actually collected, with every number auditable.

## Positioning

The mechanism a neighbor could not copy: contract-terms-in, evidence-measured dwell, deterministic money math, and a human gate on every send — the AI never computes final money and nothing is ever auto-sent. Claims are drafted for review, not fired off.

## Operating Context

The product today is a Next.js frontend (`web/`) rendering clearly-marked dev fixture data through one data-access seam (`web/src/lib/data.ts`). The backend is owned by the co-founder (DECISIONS.md D-09) and plugs in behind those DTO shapes. Approvals in the preview are local human actions; nothing leaves the app.

## Capabilities and Constraints

- Frontend-only by founder decision; no backend calls anywhere.
- Human control is a product principle, not a feature flag: never auto-send, never auto-approve extraction, AI never computes final money.
- Fixture data only; every page carries a dev-preview honesty badge.
- Claims: no fabricated business numbers, customers, or testimonials. Illustrative content must be labeled synthetic.
- Target segment 10–100 power units; US market; detention is charged per the rate con's terms (free time, clock start, caps, increments).

## Brand Commitments

- Name: Dwell. Product surfaces use a teal/plum token theme (`--brand-teal #1D3A4D`, `--brand-plum #6A2153`, mauve/blush/gray) — app screens keep this world.
- The founder pinned the landing/home surface separately: image-forward, editorial, minimalistic, luxurious — warm whites, soft greys, generous negative space, one restrained accent (confirmed: deep plum), high-end print-magazine typography, GSAP + Three.js scroll motion. That pin governs `/` only.
- Voice: quiet, concrete, human-controlled. No hype, no gamification.

## Evidence on Hand

PRD, business plan and roadmap docs at repo root; `evals/` corpus fixtures; the fixture dataset in `web/src/lib/fixtures.ts` (brokers, facilities, drivers, claims) usable as labeled synthetic demonstration data. No licensed photography (confirmed: imagery is generative/code-made), no real testimonials, no pricing.

## Product Principles

1. A human decides. The product assists; approval and sending are explicit human acts.
2. Every number cites its source. Extraction shows the clause; math is deterministic and auditable.
3. No clause, no claim. Missing evidence routes to review, never invention.
4. Honest previews. Synthetic data is labeled as such everywhere a visitor could mistake it.

## Accessibility & Inclusion

Reduced-motion users get a fully readable static page (all scroll animation must no-op). Keyboard operability and focus visibility are required on every interactive element. Charts and figures need text equivalents.
