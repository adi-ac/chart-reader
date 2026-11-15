import type { Projection } from "./cost";
import { BUDGET_USD } from "./cost";
import type { RunRecord } from "./runner";

export type EvalStatus = { complete: true } | { complete: false; reason: string };

export interface Disagreement {
  file: string;
  run: number;
  note: string;
}

interface ReportInput {
  records: RunRecord[];
  status: EvalStatus;
  projection: Pick<Projection, "totalUsd">;
  spentUsd: number;
  expectedLink1Runs: number;
  /** Set when stored runs are scored again offline. The report then says it isn't a new result. */
  rescore?: { of: string; officialVerdict: string; note: string };
}

export function buildReport(input: ReportInput) {
  const link1 = input.records
    .filter((r) => r.group === "link1")
    .sort((a, b) => a.file.localeCompare(b.file) || a.run - b.run);
  const json = summarize(input);
  return { json, markdown: renderMarkdown(json, link1) };
}

function summarize({ records, status, projection, spentUsd, expectedLink1Runs, rescore }: ReportInput) {
  const sorted = [...records].sort((a, b) => a.file.localeCompare(b.file) || a.run - b.run);
  const link1 = sorted.filter((r) => r.group === "link1");
  const notSupported = sorted.filter((r) => r.group === "not_supported");

  const silentMisses = link1.flatMap((r) =>
    r.score.traps
      .filter((t) => t.result === "silent_miss")
      .map((t) => ({ file: r.file, run: r.run, trap: t.type, reason: t.reason })),
  );
  const overAsks = link1.flatMap((r) =>
    r.score.overAsks.map((o) => ({ file: r.file, run: r.run, ...o })),
  );
  const contradictedTraps = link1.flatMap((r) =>
    (r.score.contradictedTraps ?? []).map((t) => ({ file: r.file, run: r.run, ...t })),
  );
  const unlistedTraps = link1.flatMap((r) =>
    (r.score.unlistedTraps ?? []).map((t) => ({ file: r.file, run: r.run, ...t })),
  );
  const otherFailures = link1.flatMap((r) =>
    r.score.failures
      .filter((f) => !f.startsWith("silent miss") && !f.startsWith("contradicted trap"))
      .map((f) => ({ file: r.file, run: r.run, failure: f })),
  );
  const fallbackRuns = sorted.filter((r) => r.outcome.meta?.fallbackServed);
  const disagreements = sorted.flatMap(findDisagreements);

  const verdict = status.complete
    ? link1.length === expectedLink1Runs && link1.every((r) => r.score.pass)
      ? "PASS"
      : "FAIL"
    : null;

  return {
    rescore: rescore ?? null,
    status: status.complete ? "complete" : "INCOMPLETE",
    incompleteReason: status.complete ? null : status.reason,
    link1: {
      verdict,
      runs: link1.length,
      expectedRuns: expectedLink1Runs,
      passedRuns: link1.filter((r) => r.score.pass).length,
      silentMisses,
      overAsks,
      questions: link1.reduce((n, r) => n + r.score.questionCount, 0),
      contradictedTraps,
      unlistedTraps,
      otherFailures,
    },
    notSupported: notSupported.map((r) => ({
      file: r.file,
      run: r.run,
      pass: r.score.pass,
      failures: r.score.failures,
    })),
    fallbackRuns: fallbackRuns.map((r) => ({ file: r.file, run: r.run, model: r.outcome.meta?.servedModel })),
    judgeDisagreements: disagreements,
    cost: { projectedUsd: projection.totalUsd, spentUsd, budgetUsd: BUDGET_USD },
  };
}

function findDisagreements(r: RunRecord): Disagreement[] {
  if (!r.judge) return [];
  if (!r.judge.ok) return [{ file: r.file, run: r.run, note: `judge failed: ${r.judge.detail}` }];
  const v = r.judge.verdict;
  const notes: string[] = [];

  for (const t of r.score.traps) {
    const j = v.traps.find((jt) => jt.type === t.type);
    if (!j) continue;
    const structuredCaught = t.result === "stated" || t.result === "asked";
    const judgeCaught = j.verdict === "stated_correctly" || j.verdict === "asked";
    if (structuredCaught !== judgeCaught) {
      notes.push(`${t.type}: structured says ${t.result}, judge says ${j.verdict} (${j.why})`);
    }
  }
  for (const c of v.contradictions) {
    notes.push(`contradicts the key${c.claimId ? ` (claim ${c.claimId})` : ""}: ${c.keyFact}. ${c.why}`);
  }
  if (v.passCondition.applies && v.passCondition.met !== null && v.passCondition.met !== r.score.pass) {
    notes.push(
      `pass condition: structured says ${r.score.pass ? "pass" : "fail"}, judge says ${v.passCondition.met ? "met" : "not met"} (${v.passCondition.why})`,
    );
  }
  return notes.map((note) => ({ file: r.file, run: r.run, note }));
}

type ReportJson = ReturnType<typeof summarize>;

function renderMarkdown(j: ReportJson, link1: RunRecord[]): string {
  const lines: string[] = [];
  const usd = (n: number) => `$${n.toFixed(2)}`;

  if (j.rescore) {
    lines.push(
      `# Link 1 RE-SCORE, not a new result: ${j.link1.verdict}`,
      "",
      `Stored runs from ${j.rescore.of}, scored again offline with the current scorer. No API calls were made. The official result stays ${j.rescore.officialVerdict}. ${j.rescore.note}`,
      "",
      `${j.link1.passedRuns} of ${j.link1.runs} runs pass under the current scorer, with ${j.link1.silentMisses.length} silent misses and ${j.link1.contradictedTraps.length} contradicted traps.`,
      "",
    );
  } else if (j.status === "INCOMPLETE") {
    lines.push(
      "# Link 1 eval: INCOMPLETE — not an official result",
      "",
      `The run stopped early: ${j.incompleteReason}. Runs that finished are listed below for diagnosis only. Nothing here counts toward the link-1 bar. Fix the cause and rerun all ${j.link1.expectedRuns}.`,
      "",
    );
  } else {
    lines.push(
      `# Link 1 eval: ${j.link1.verdict}`,
      "",
      `Pass bar: zero silent misses across all ${j.link1.expectedRuns} runs. ${j.link1.passedRuns} of ${j.link1.runs} runs passed, with ${j.link1.silentMisses.length} silent misses.`,
      "",
    );
  }

  lines.push(
    "| | |",
    "| --- | --- |",
    `| Runs | ${j.link1.runs} of ${j.link1.expectedRuns} |`,
    `| Runs passed | ${j.link1.passedRuns} |`,
    `| Silent misses | ${j.link1.silentMisses.length} |`,
    `| Over-asks | ${j.link1.overAsks.length} (of ${j.link1.questions} questions) |`,
    `| Contradicted traps | ${j.link1.contradictedTraps.length} |`,
    `| Unlisted traps (for review, not failures) | ${j.link1.unlistedTraps.length} |`,
    `| Other failures | ${j.link1.otherFailures.length} |`,
    `| Fallback-model runs | ${j.fallbackRuns.length} |`,
    `| Judge disagreements | ${j.judgeDisagreements.length} |`,
    `| Spent | ${usd(j.cost.spentUsd)} (projected ${usd(j.cost.projectedUsd)}, budget ${usd(j.cost.budgetUsd)}) |`,
    "",
    "## Per chart",
    "",
    "| Chart | Runs passed | Silent misses | Questions per run | Over-asks |",
    "| --- | --- | --- | --- | --- |",
  );
  const files = [...new Set(link1.map((r) => r.file))];
  for (const file of files) {
    const runs = link1.filter((r) => r.file === file);
    lines.push(
      `| ${file} | ${runs.filter((r) => r.score.pass).length}/${runs.length} | ${runs.reduce((n, r) => n + r.score.silentMisses, 0)} | ${runs.map((r) => r.score.questionCount).join(", ")} | ${runs.reduce((n, r) => n + r.score.overAsks.length, 0)} |`,
    );
  }

  lines.push("", "## Silent misses", "");
  if (j.link1.silentMisses.length === 0) lines.push("None.");
  for (const m of j.link1.silentMisses) lines.push(`- ${m.file} #${m.run}, ${m.trap}: ${m.reason}`);

  lines.push("", "## Over-asking", "", "Allowed within the three-question cap, and reported as its own number.", "");
  if (j.link1.overAsks.length === 0) lines.push("None.");
  for (const o of j.link1.overAsks) lines.push(`- ${o.file} #${o.run}, question ${o.questionId} about ${o.trap}: ${o.reason}`);

  lines.push("", "## Contradicted traps", "", "A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.", "");
  if (j.link1.contradictedTraps.length === 0) lines.push("None.");
  for (const t of j.link1.contradictedTraps) {
    lines.push(`- ${t.file} #${t.run}, ${t.type}${t.axis ? ` on ${t.axis}` : ""}: ${t.reason}. Reading: ${t.detail}`);
  }

  lines.push("", "## Unlisted traps: for human review", "", "A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.", "");
  if (j.link1.unlistedTraps.length === 0) lines.push("None.");
  for (const t of j.link1.unlistedTraps) {
    lines.push(`- ${t.file} #${t.run}, ${t.type}${t.axis ? ` on ${t.axis}` : ""}: ${t.detail}`);
  }

  lines.push("", "## Other failures (wrong path, errors, contract violations)", "");
  if (j.link1.otherFailures.length === 0) lines.push("None.");
  for (const f of j.link1.otherFailures) lines.push(`- ${f.file} #${f.run}: ${f.failure}`);

  lines.push("", "## Runs a fallback model answered", "");
  if (j.fallbackRuns.length === 0) lines.push("None.");
  for (const f of j.fallbackRuns) lines.push(`- ${f.file} #${f.run}: ${f.model}`);

  lines.push(
    "",
    "## Judge disagreements: review before accepting",
    "",
    "The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.",
    "",
  );
  if (j.judgeDisagreements.length === 0) lines.push("None.");
  for (const d of j.judgeDisagreements) lines.push(`- ${d.file} #${d.run}: ${d.note}`);

  lines.push("", "## Not supported (outside the link-1 bar)", "");
  if (j.notSupported.length === 0) lines.push("No runs.");
  for (const n of j.notSupported) {
    lines.push(`- ${n.file} #${n.run}: ${n.pass ? "pass" : `FAIL (${n.failures.join("; ")})`}`);
  }

  return `${lines.join("\n")}\n`;
}
