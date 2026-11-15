// npm run eval:baseline
// One read (both calls) and one judge call on eval/baseline-chart/, a chart
// drawn for this purpose and kept out of the test set. Their token usage is
// saved to eval/cost-baseline.json, which the eval uses to project its cost.

import { readFileSync } from "node:fs";
import path from "node:path";
import { splitWire, toWire } from "../src/lib/reading/schema";
import { MODEL, messagesApi, type TokenUsage } from "../src/lib/read/api";
import { createAnthropicClient } from "../src/lib/read/client";
import { mediaTypeFor, readChart } from "../src/lib/read/readChart";
import { BASELINE_FILE, costOf, saveBaseline } from "./cost";
import { judgeRun } from "./judge";
import type { KeyChart } from "./keys";
import { describeError } from "./runner";

const DIR = path.resolve(process.cwd(), "eval/baseline-chart");

const show = (label: string, u: TokenUsage) =>
  console.log(
    `  ${label}: input ${u.inputTokens}, cache write ${u.cacheCreationInputTokens}, cache read ${u.cacheReadInputTokens}, output ${u.outputTokens}, $${costOf(u).toFixed(4)}`,
  );

async function main(): Promise<number> {
  const imagePath = path.join(DIR, "chart.png");
  const key = JSON.parse(readFileSync(path.join(DIR, "key.json"), "utf8")) as KeyChart;
  const api = messagesApi(createAnthropicClient());

  const read = await readChart(api, {
    data: readFileSync(imagePath),
    mediaType: mediaTypeFor(imagePath),
  });
  console.log(`Read: ${read.ok ? "ok" : `${read.failure.kind}: ${read.failure.detail}`}, served by ${read.meta.servedModel}`);
  show("call 1", read.meta.calls.structure);
  if (read.meta.calls.details) show("call 2", read.meta.calls.details);

  const reading = read.ok
    ? read.reading
    : read.failure.kind === "contract_violation"
      ? read.failure.reading
      : null;
  const details = read.meta.calls.details;
  if (!reading || !details) {
    console.error(
      reading
        ? `The baseline chart took the ${reading.path} path, so call 2 wasn't made and can't be measured. No baseline was saved.`
        : "No reading to judge, so no baseline was saved.",
    );
    return 1;
  }

  const judge = await judgeRun(api, key, reading);
  console.log(`Judge: ${judge.ok ? "ok" : judge.detail}`);
  if (!judge.usage) return 1;
  show("judge", judge.usage);
  const total = costOf(read.meta.usage) + costOf(judge.usage);
  console.log(`Total: $${total.toFixed(4)}`);

  saveBaseline({
    measuredOn: new Date().toISOString(),
    model: MODEL,
    read: { structure: read.meta.calls.structure, details },
    judge: judge.usage,
    structure: splitWire(toWire(reading)).structure,
    reading,
  });
  console.log(`Saved ${path.relative(process.cwd(), BASELINE_FILE)}.`);
  console.log(JSON.stringify({ reading, judge: judge.ok ? judge.verdict : null }, null, 2));
  return read.ok && judge.ok ? 0 : 1;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
