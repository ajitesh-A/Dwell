# Product Requirements Document (PRD) v2: Dwell

**Version:** 2.0 · **Date:** 29 Nov 2026 · **Owner:** Sai Srijan (solo founder) · **Status:** Draft for validation — supersedes `Dwell_PRD.md` (7 Oct 2026)
Related: `01_Business_Plan.md`, `03_Technical_Roadmap.md`. Planning only; nothing is built.

## 1. Problem
US carriers with 10–100 trucks lose revenue to detention they never bill, bill late, or can't collect. ATRI reports detention on ~39% of stops (reefer ~56%) and that fewer than half of detention invoices are paid. Terms live in inconsistent rate-con PDFs; ELD timestamps are never joined to them; claims are late, thinly evidenced, and followed up inconsistently. Some brokers require billing within 24 hours.

## 2. Vision and positioning
Dwell is the **detention claim desk** for small and mid-size carriers: it connects to the ELD they already run, reads their rate-cons, detects billable dwell, drafts an evidence-backed claim, and tracks it to payment — with a person approving every send. It does not replace the TMS.
Competitors exist (e.g. Bubba.ai, DockChron, EKA DockTime, Ditat); Dwell wins on back-office workflow, packet quality, onboarding service and price/ROI fit — not on novelty.

## 3. Users
| Persona | Role | Needs |
|---|---|---|
| **Owner** (10–30 trucks) | Buyer | Proof of $ recovered; no relationship damage; low effort |
| **Billing/back-office clerk** (primary daily user) | Approves claims, chases brokers | Clear queue, evidence at a glance, fast approve, email threads in one place |
| **Dispatcher** | Sees live detention risk | Alerts when a truck is nearing/over free time; missing-clause warnings before dispatch |
| **Controller/Ops manager** (30–100 trucks) | Oversight | Dashboard by broker/shipper/lane; audit trail |

## 4. Goals and non-goals
**Goals (MVP):** first claim sent ≤7 days after signup; ≥80% of drafts approved by the carrier; broker approval/payment ≥50% within 60 days; extraction ≥95% on critical fields; onboarding <30 min.
**Non-goals (MVP):** TMS replacement, dispatch/payroll, driver app, load matching, SMS, multi-language, automated broker-portal submission, auto-send without approval, customer-mailbox sending, LTL/drayage.

## 5. Scope — MVP features
Priority: P0 = required for first pilot; P1 = required before general availability.

| ID | Feature | Priority | Acceptance criteria (summary) |
|---|---|---|---|
| F1 | Auth, organisation, roles (owner, billing, dispatcher, viewer), MFA for owner | P0 | Tenant isolation proven by automated tests; invite flow |
| F2 | ELD connection — **Samsara first** (OAuth, read-only); Motive via partner approval later | P0 | Connect/disconnect in <5 min; status + last-sync shown; revocation honoured |
| F3 | Rate-con intake: per-org email address + manual upload; dedupe; multi-page/scan support | P0 | PDF processed in <5 min; failures visible with retry |
| F4 | AI extraction: free time, rate/hour, caps, clock-start rule, layover, TONU, notice rules, claim deadline, required docs, stops — each with **quoted clause + page + confidence** | P0 | Meets eval pass bars; low confidence → human review; versioned prompt/model |
| F5 | Missing-terms alert at intake ("no detention clause on this rate-con") | P0 | Alert within 10 min of ingestion |
| F6 | Load/stop matching and facility geofences (auto-suggest, manual edit, overlap warning) | P0 | ≥90% of stops auto-matched in pilots; edits stored per facility |
| F7 | Dwell detection engine: arrival/departure, appointment, free-time rule, facility time zone | P0 | Fixture suite green (early/late, missing pings, DST, multi-stop, drop-and-hook) |
| F8 | **Real-time threshold alert** to dispatcher, and optional draft "detention accruing" notice to broker | P0 | Alert fires within 5 min of threshold; notice requires approval |
| F9 | Claim packet generation (PDF + email body): timestamps, map, quoted clause, math, doc references | P0 | One-click preview; all numbers trace to evidence |
| F10 | **Approval queue** — mandatory human review before any send | P0 | No outbound email without approver; every action in audit log; <60 s median per claim |
| F11 | Follow-up cadence: notice → claim in 24–48 h → +3/+7/+14 days; stop on reply; per-broker rules/tone | P0 | Stops automatically on reply or payment mark |
| F12 | Claim lifecycle tracking (sent, acknowledged, disputed, partial, paid, written off) with manual updates and inbound-reply threading | P0 | State machine enforced; history retained |
| F13 | Recovery dashboard: detected, claimed, collected, disputed, written off; by broker, shipper, lane; CSV export | P0 | Numbers reconcile to claims table |
| F14 | Weekly recovery digest email to owner | P1 | Opt-in/out |
| F15 | Multi-user, per-user notifications | P1 | Role-based |
| F16 | Audit log and data export/deletion (customer-triggered) | P1 | Deletion completes ≤30 days and is logged |
| F17 | Billing: Stripe subscriptions by tier, invoices, dunning | P1 | Tier by truck count; trial/pilot flag |
| F18 | Admin console (founder): impersonation with audit, job retry, replay | P1 | Every impersonation logged |

## 6. Key user journey
1. **Sign-up (5 min):** create org, invite teammates.
2. **Connect:** ELD OAuth; set rate-con forwarding address; confirm facilities.
3. **History import:** last 90 days to produce the "Leak Report" and first drafts.
4. **Extraction:** each rate-con parsed; clause shown beside source; missing clause flagged.
5. **Detection:** dwell clock runs; dispatcher alerted at threshold; optional notice drafted.
6. **Draft:** claim packet assembled within hours of departure.
7. **Review:** clerk approves/edits in the queue.
8. **Send and follow up:** cadence runs; replies thread in; outcome recorded.
9. **Learn:** per-broker/shipper views and notes improve the next claim.

## 7. Requirements by area
**Extraction.** Output JSON schema with citation per field; reject answers lacking a quote; escalate low confidence; never auto-approve; store raw text and model/prompt version.
**Dwell engine.** Clock start = later of appointment and arrival unless the contract says otherwise; handle detached trailers, appointment windows, facility time zones; every event stores its evidence source.
**Claims.** Deterministic math; round per contract; cap handling; deadline tracking with warnings; duplicate prevention.
**Email.** Authenticated sending domain; Reply-To carrier; unsubscribe not required for transactional claims but include carrier contact; bounce handling; per-broker tone presets.
**Dashboard.** Definitions: *Detected* = events over free time; *Claimed* = approved and sent; *Collected* = marked paid; *Written off* = manual with reason.

## 8. Non-functional requirements
| Area | Requirement |
|---|---|
| Security | RLS tenant isolation; encrypted tokens and data in transit/at rest; read-only ELD scopes; least-privilege service roles; audit logs; MFA for owners; incident runbook (including partner-required reporting windows) |
| Privacy | Store minimum location evidence (stop-level); retention policy; deletion on request; no camera/CAN-bus data; DPA + subprocessor list |
| Reliability | Idempotent jobs; retries with backoff; backups with tested restore; target 99.5% monthly uptime during pilots |
| Performance | Dwell alert ≤5 min from threshold; rate-con processed ≤5 min; dashboard p95 <2 s |
| Accuracy | Extraction eval pass bars (Technical Roadmap §6) |
| Compliance | CCPA-aware privacy policy; CAN-SPAM for any marketing email; ELD partner terms honoured |
| Accessibility/UX | Keyboard-first approval queue; works on laptop and tablet |
| Cost | AI cost per customer <$5/month; per-org LLM spend caps |

## 9. Integrations
| System | Method | Phase |
|---|---|---|
| Samsara | OAuth2 via partner app (application: weekly review) | MVP |
| Motive | Partner program application (terms require written consent to distribute; data-use limits) | Phase T6 |
| Multi-ELD aggregator | Quote-based, per-vehicle pricing unknown | Phase T6 |
| Email | Resend (outbound + inbound) | MVP |
| Payments | Stripe | P1 |
| AI | Anthropic Claude Haiku 5.5, Sonnet 5.5 fallback | MVP |
| Maps | Static map imagery for packets (provider TBD; check licence) | MVP |

## 10. Success metrics
| Metric | Target | Where measured |
|---|---|---|
| Time to first claim sent | ≤7 days | Onboarding events |
| Extraction accuracy (critical fields) | ≥95% | Eval corpus |
| Draft approval rate | ≥80% | Approval queue |
| Broker approval/payment rate | ≥50% in 60 days | Claim states |
| Detected vs. billed gap closed | +30 pts collected share (assumption) | Dashboard / audit baseline |
| Monthly churn | <5% | Billing |
| Founder hours per customer | <3/month | Time log |

## 11. Release plan
1. **Alpha (internal):** audit data end-to-end.
2. **Pilot (5 design partners, ~Month 4):** founder-supported.
3. **GA (~Month 6–7):** production gate passed; paid tiers.
4. **Phase T6:** second ELD, accessorials, partner APIs.

## 12. Dependencies, assumptions, open questions
- Samsara partner approval and sandbox access; Motive approval uncertain.
- Carrier consent to use rate-cons and ELD data; data-handling agreement.
- Per-vehicle ELD data costs (aggregator) unknown — affects margin and price.
- Do brokers accept detention claims by email, or only via portal? Share by broker — collect during audits.
- Legal review: use of ELD-derived data for cross-customer analytics.
- Assumptions to validate: stops/truck/week, billable-detention share, average rate, today's collection %, willingness to pay (see ValueModel).

## 13. Risks
See Business Plan §9 and Technical Roadmap §10.

## 14. Changes from PRD v1
Real-time notice added; Samsara-first; data minimisation; competition acknowledged; data-moat claim re-scoped; metrics and acceptance criteria made testable; billing, admin and deletion added; cadence changed to notice → 24–48 h claim → follow-ups.
