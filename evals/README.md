# Validation assets

Two credential-free tools that support the pre-pilot validation work in
`02_Business_Roadmap.md` (weeks 1–6) and `03_Technical_Roadmap.md` (Gate G2):

1. **Detention Leak Audit** (`src/domain/audit/leakAudit.ts`) — computes the
   free 90-day audit the founder hands a prospect.
2. **Rate-con evaluation corpus** (this directory + `src/domain/evals/`) —
   labels real rate confirmations and scores AI extraction against them.

Both are pure logic with no network or LLM calls; the same deterministic engines
the product uses.

---

## 1. Detention Leak Audit

Given a carrier's stops (terms + arrival/departure evidence + what they actually
invoiced for detention), `computeLeakAudit` produces:

- detected detention events and dollars owed under contract terms,
- dollars invoiced vs. owed → **the leak** (and any overbilling),
- rollups by broker and facility (by leak and by dwell),
- up to N sample claim packets (built only where a clause is on file),
- every stop excluded for missing evidence, listed separately.

`renderLeakAuditMarkdown(report)` renders the body of the audit (Markdown, ready
for PDF/email). Example:

```ts
import { computeLeakAudit, renderLeakAuditMarkdown } from "dwell";

const report = computeLeakAudit(stops, {
  asOfMs: Date.now(),
  carrierName: "Acme Carriers Inc",
  samplePacketCount: 3,
});
console.log(renderLeakAuditMarkdown(report));
```

Stops that need review or are still open are **excluded from dollar totals** and
counted separately — an audit must never inflate the opportunity with weak
evidence. The rendered report states that every claim needs human approval.

---

## 2. Rate-con evaluation corpus

### Layout

```
evals/
  corpus/                 the real corpus (labels committed, PDFs are not)
    rc-0001.label.json    ground truth, human-labelled
    rc-0001.pred.json     model output for that document
  fixtures/               SYNTHETIC pairs used to test the harness only
```

A `null` label value means "the document does not state this term". The model
must match nulls too: inventing a value for a term the contract lacks is scored
as a **fabrication**, and an unflagged fabrication fails the safety gate.

### Workflow (per document)

1. Collect a rate confirmation you are permitted to use (keep the PDF itself in
   private storage — do **not** commit it; the repo only holds terms + broker
   name, no personal data).
2. Create a blank label:
   ```bash
   npm run label:new -- --id rc-0001 --broker "Broker Name" --format scanned --multi-stop
   ```
3. Fill `evals/corpus/rc-0001.label.json` by hand (ideally double-labelled for
   the first 20). Include `requiredDocuments` as free text if present.
4. Add the model output as `evals/corpus/rc-0001.pred.json` (until the Anthropic
   adapter is wired, paste a saved/staged extraction in the schema shape).
5. Run the scorer:
   ```bash
   npm run eval
   ```

### What it reports

- per-field accuracy, with **critical fields** (free time, rate, clock-start)
  called out — these are the fields that determine money,
- misses (term present, model returned nothing),
- wrong values (present but different),
- **fabrications** (model returned a term the document does not contain),
- validator catch rate: for each wrong value, would `validateExtraction` have
  routed it to human review?
- **dangerous fabrications** — fabricated values the validator did *not* catch;
  must be zero.

### Gate G2 thresholds

`DEFAULT_GATE_CONFIG` encodes the roadmap requirements:

| Requirement | Threshold | Source |
|---|---|---|
| Labelled documents | ≥ 100 | Business Roadmap weeks 1–6 |
| Critical-field accuracy | ≥ 95% | Technical Roadmap Gate G2 |
| Scanned documents | ≥ 1 | corpus must include scanned docs |
| Multi-stop documents | ≥ 1 | corpus must include multi-stop |
| Brokers represented | ≥ 3 | "multiple top brokers" |
| Unflagged fabrications | 0 | safety: human control |

`npm run eval` exits non-zero until the gate passes, so CI can track it. Before
the corpus exists it reports "not yet" — that is expected, not a failure of the
harness.

### Synthetic fixtures

`evals/fixtures/` contains three clearly-marked synthetic documents used to test
the harness (a clean digital doc, a scanned doc with a deliberately wrong rate
and a missed term, and a no-clause doc). They are **not** evidence of real model
accuracy and must never be presented as such. Run them with:

```bash
npm run eval -- evals/fixtures
```
