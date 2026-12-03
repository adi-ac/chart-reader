// npm run eval:rescore -- eval/results/<timestamp>
//
// Scores the stored runs of a finished eval again with the current scorer and
// errata. Offline: no API calls, nothing billed. The output is labelled a
// re-score and written next to the official report, which it never replaces,
// in a new folder each time: rescore/, rescore-2/, and so on.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { RUNS_PER_CHART } from "./cost";
import { loadEvalCharts } from "./keys";
import { buildReport } from "./report";
import type { RunRecord } from "./runner";
import { scoreRun } from "./score";

function main(): number {
  const dir = process.argv[2];
  if (!dir) {
    console.error("Usage: npm run eval:rescore -- eval/results/<timestamp>");
    return 1;
  }
  const official = JSON.parse(readFileSync(path.join(dir, "report.json"), "utf8")) as {
    rescore?: unknown;
    suite?: string;
    status: string;
    incompleteReason: string | null;
    link1: { verdict: string | null; passedRuns: number; runs: number };
    cost: { projectedUsd: number; spentUsd: number };
  };
  if (official.rescore) {
    console.error(`${dir} holds a re-score, not an official run.`);
    return 1;
  }
  if (official.suite && official.suite !== "link1") {
    console.error(`${dir} is a ${official.suite} run. Re-scoring covers official link-1 runs only.`);
    return 1;
  }

  const charts = new Map(loadEvalCharts({ requireImages: false }).map((c) => [c.file, c]));
  const runsDir = path.join(dir, "runs");
  const records: RunRecord[] = readdirSync(runsDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const stored = JSON.parse(readFileSync(path.join(runsDir, f), "utf8")) as RunRecord;
      const chart = charts.get(stored.file);
      if (!chart) throw new Error(`${stored.file} isn't in the eval any more`);
      return { ...stored, score: scoreRun(chart.key, stored.outcome) };
    });

  const officialVerdict = `${official.link1.verdict ?? official.status} (${official.link1.passedRuns}/${official.link1.runs})`;
  const report = buildReport({
    records,
    status:
      official.status === "complete"
        ? { complete: true }
        : { complete: false, reason: official.incompleteReason ?? "the official run was incomplete" },
    projection: { totalUsd: official.cost.projectedUsd },
    spentUsd: official.cost.spentUsd,
    expectedRuns: [...charts.values()].filter((c) => c.group === "link1").length * RUNS_PER_CHART,
    rescore: {
      of: path.basename(dir),
      officialVerdict,
      note: "See eval/SCORER-CHANGES.md for what changed and test-set/errata.md for the key errata.",
    },
  });

  // Each re-score gets its own folder (rescore, rescore-2, ...), so earlier ones stay on record.
  let outDir = path.join(dir, "rescore");
  for (let n = 2; existsSync(outDir); n++) outDir = path.join(dir, `rescore-${n}`);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "report.json"), `${JSON.stringify(report.json, null, 2)}\n`);
  writeFileSync(path.join(outDir, "report.md"), report.markdown);

  const before = new Map(
    readdirSync(runsDir).map((f) => {
      const r = JSON.parse(readFileSync(path.join(runsDir, f), "utf8")) as RunRecord;
      return [`${r.file} #${r.run}`, r.score];
    }),
  );
  console.log(`Re-score of ${path.basename(dir)} (official: ${officialVerdict}); offline, nothing billed.`);
  const link1 = report.json.link1!; // a re-score of a link-1 run is always the link1 suite
  console.log(`Under the current scorer: ${link1.verdict}, ${link1.passedRuns}/${link1.runs} link-1 runs pass.`);
  for (const r of records.sort((a, b) => a.file.localeCompare(b.file) || a.run - b.run)) {
    const was = before.get(`${r.file} #${r.run}`);
    const old = was?.failures ?? [];
    const now = r.score.failures;
    if (was?.pass === r.score.pass && old.join("|") === now.join("|")) continue;
    console.log(`  ${r.file} #${r.run}: ${was?.pass ? "pass" : "FAIL"} -> ${r.score.pass ? "pass" : "FAIL"}`);
    for (const f of old.filter((x) => !now.includes(x))) console.log(`    - no longer: ${f}`);
    for (const f of now.filter((x) => !old.includes(x))) console.log(`    + now: ${f}`);
  }
  console.log(`Wrote ${path.join(outDir, "report.md")}.`);
  return 0;
}

process.exit(main());
