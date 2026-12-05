#!/usr/bin/env node
/**
 * Rate-con extraction evaluation runner.
 *
 * Usage:
 *   npm run eval                        # scores evals/corpus (the real corpus)
 *   npm run eval -- evals/fixtures      # scores the synthetic fixtures
 *   npm run eval -- evals/corpus --json # machine-readable output
 *
 * Exit codes: 0 = gate passed, 1 = gate failed, 2 = no predictions to score.
 * Requires a build first (the npm script runs `npm run build`).
 */
import { resolve } from "node:path";
import { loadCorpus, renderEvalReport, scoreCorpus } from "../dist/index.js";

const args = process.argv.slice(2);
const json = args.includes("--json");
const positional = args.filter((a) => !a.startsWith("--"));
const dir = resolve(positional[0] ?? "evals/corpus");

const corpus = await loadCorpus(dir);

if (corpus.entries.length === 0) {
  console.log(`No labels found in ${dir}.`);
  console.log("Create labels with writeLabelTemplate() (see evals/README.md), then re-run.");
  process.exit(2);
}

if (corpus.missingPredictions.length > 0) {
  console.error(
    `[eval] ${corpus.missingPredictions.length} label(s) have no prediction yet: ` +
      corpus.missingPredictions.join(", "),
  );
}

const score = scoreCorpus(corpus.inputs);

if (json) {
  const { docs, gate, ...rest } = score;
  console.log(JSON.stringify({ ...rest, gate, mismatches: docs.flatMap((d) => d.fields.filter((f) => !f.correct).map((f) => ({ doc: d.id, ...f }))) }, null, 2));
} else {
  console.log(renderEvalReport(score));
}

process.exit(score.gate.passed ? 0 : 1);
