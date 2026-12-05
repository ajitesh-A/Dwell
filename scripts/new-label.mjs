#!/usr/bin/env node
/**
 * Create a blank ground-truth label for a rate confirmation.
 *
 *   npm run label:new -- --id rc-0001 --broker "XPO" --format scanned --multi-stop
 *   npm run label:new -- --id rc-0002 --broker "TQL" --format digital --dir evals/corpus
 *
 * The template is written to <dir>/<id>.label.json with every scored field set
 * to null. Fill the real values by hand (or with a second reviewer), then add
 * <id>.pred.json from the model and run `npm run eval`.
 */
import { resolve } from "node:path";
import { writeLabelTemplate } from "../dist/index.js";

function arg(name, def = undefined) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
}

const id = arg("id");
const broker = arg("broker");
const format = arg("format", "digital");
const multiStop = Boolean(arg("multi-stop", false));
const dir = resolve(arg("dir", "evals/corpus"));

if (!id || !broker || typeof id !== "string" || typeof broker !== "string") {
  console.error('Usage: npm run label:new -- --id <id> --broker "<name>" [--format digital|scanned] [--multi-stop] [--dir <dir>]');
  process.exit(1);
}
if (format !== "digital" && format !== "scanned") {
  console.error('--format must be "digital" or "scanned"');
  process.exit(1);
}

const path = await writeLabelTemplate(dir, id, { broker, format, multiStop });
console.log(`Wrote label template: ${path}`);
console.log("Fill in the fields by hand, then add the model prediction and run `npm run eval`.");
