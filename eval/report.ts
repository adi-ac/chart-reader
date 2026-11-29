import type { Projection } from "./cost";
import { headlineFit } from "../src/lib/reading/headlineFit";
import { BUDGET_USD } from "./cost";
import type { RunRecord } from "./runner";

export type EvalStatus = { complete: true } | { complete: false; reason: string };

/**
 * link1: the 39 link-1 runs plus the not-supported runs. holdout: the holdout
 * charts. dev: retired holdout charts, a development check, never a holdout result.
 */
export type Suite = "link1" | "holdout" | "dev";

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
  /** How many runs of the scored group a complete run has. */
  expectedRuns: number;
  /** Defaults to link1. */
  suite?: Suite;
  /** Holdout runs: the official link-1 report they follow. */
  follows?: string;
  /** Holdout runs: retired holdout charts that were skipped, with why. */
  skipped?: { file: string; reason: string }[];
  /** Set when stored runs are scored again offline. The report then says it isn't a new result. */
  rescore?: { of: string; officialVerdict: string; note: string };
  /** A comparison run (2026-11-28): the read on another model or effort. Never an official result. */
  variant?: { label: string; model?: string; effort?: string };
  /** The run's spend limit, when it isn't BUDGET_USD. */
  limitUsd?: number;
  /** A comparison run made the official result afterwards, when its prompt shipped (2026-11-30):
   *  what it was run as, and why. Its records are the run's own; only the report is rebuilt. */
  promoted?: { from: string; note: string };
}

const TITLE: Record<Suite, string> = { link1: "Link 1", holdout: "Holdout", dev: "Development check" };

export function buildReport(input: ReportInput) {
  const summary = summarize(input);
  const { scored, ...rest } = summary;
  // The scored group is named for its suite in report.json: "link1" or "holdout".
  const json: ReportJson = { ...rest, [summary.suite]: scored };
  return { json, markdown: renderMarkdown(summary, scoredRecords(input)) };
}

function byFileAndRun(a: RunRecord, b: RunRecord): number {
  return a.file.localeCompare(b.file) || a.run - b.run;
}

function scoredRecords({ records, suite = "link1" }: ReportInput): RunRecord[] {
  return records.filter((r) => r.group === suite).sort(byFileAndRun);
}

function summarize(input: ReportInput) {
  const { records, status, projection, spentUsd, expectedRuns, suite = "link1", follows, skipped, rescore, variant, promoted, limitUsd = BUDGET_USD } = input;
  const sorted = [...records].sort(byFileAndRun);
  const scored = scoredRecords(input);
  const notSupported = sorted.filter((r) => r.group === "not_supported");

  const silentMisses = scored.flatMap((r) =>
    r.score.traps
      .filter((t) => t.result === "silent_miss")
      .map((t) => ({ file: r.file, run: r.run, trap: t.type, reason: t.reason })),
  );
  const overAsks = scored.flatMap((r) =>
    r.score.overAsks.map((o) => ({ file: r.file, run: r.run, ...o })),
  );
  const contradictedTraps = scored.flatMap((r) =>
    (r.score.contradictedTraps ?? []).map((t) => ({ file: r.file, run: r.run, ...t })),
  );
  const unlistedTraps = scored.flatMap((r) =>
    (r.score.unlistedTraps ?? []).map((t) => ({ file: r.file, run: r.run, ...t })),
  );
  const otherFailures = scored.flatMap((r) =>
    r.score.failures
      .filter((f) => !f.startsWith("silent miss") && !f.startsWith("contradicted trap"))
      .map((f) => ({ file: r.file, run: r.run, failure: f })),
  );
  const fallbackRuns = sorted.filter((r) => r.outcome.meta?.fallbackServed);
  const retriedRuns = sorted.flatMap((r) => {
    const retry = r.outcome.meta?.retry;
    if (!retry) return [];
    const after = r.outcome.ok ? "the retry gave a valid reading" : `the retry failed too (${r.outcome.failure.kind})`;
    return [{ file: r.file, run: r.run, firstFailure: retry.firstFailure, after }];
  });
  // Adi's headline rules (2026-11-30, headlineFit): advisory, never part of pass or fail. Checked on
  // every reading that came back on the read path, so it also measures past runs.
  const headlineChecks = sorted.flatMap((r) =>
    r.outcome.ok && r.outcome.reading.path === "read" ? [{ file: r.file, run: r.run, ...headlineFit(r.outcome.reading) }] : [],
  );
  const disagreements = sorted.flatMap(findDisagreements);
  // Advisory, from the judge: never part of pass or fail.
  const defectsAssertedWithoutAsking = sorted.flatMap((r) =>
    r.judge?.ok ? (r.judge.verdict.defectsAsserted ?? []).map((d) => ({ file: r.file, run: r.run, ...d })) : [],
  );
  const questionsAsked = scored.flatMap((r) => {
    const reading = r.outcome.ok
      ? r.outcome.reading
      : r.outcome.failure.kind === "contract_violation"
        ? r.outcome.failure.reading
        : null;
    if (reading?.path !== "read") return [];
    return reading.questions.map((q) => ({
      file: r.file,
      run: r.run,
      id: q.id,
      trap: q.about.trap,
      prompt: q.prompt,
      choices: q.choices.map((c) => c.label),
      bestGuess: q.choices.find((c) => c.id === q.bestGuessChoiceId)?.label ?? null,
    }));
  });

  const verdict = status.complete
    ? scored.length === expectedRuns && scored.every((r) => r.score.pass)
      ? "PASS"
      : "FAIL"
    : null;

  return {
    suite,
    follows: follows ?? null,
    skipped: skipped ?? [],
    rescore: rescore ?? null,
    status: status.complete ? "complete" : "INCOMPLETE",
    incompleteReason: status.complete ? null : status.reason,
    scored: {
      verdict,
      runs: scored.length,
      expectedRuns,
      passedRuns: scored.filter((r) => r.score.pass).length,
      silentMisses,
      overAsks,
      questions: scored.reduce((n, r) => n + r.score.questionCount, 0),
      questionsAsked,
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
    retriedRuns,
    headlines: {
      checked: headlineChecks.length,
      withinRules: headlineChecks.filter((h) => h.ok).length,
      misses: headlineChecks.filter((h) => !h.ok).map(({ file, run, problems }) => ({ file, run, problems })),
    },
    judgeDisagreements: disagreements,
    defectsAssertedWithoutAsking,
    cost: { projectedUsd: projection.totalUsd, spentUsd, budgetUsd: limitUsd },
    variant: variant ?? null,
    promoted: promoted ?? null,
  };
}

type Summary = ReturnType<typeof summarize>;
export type ScoredGroup = Summary["scored"];
export type ReportJson = Omit<Summary, "scored"> & { link1?: ScoredGroup; holdout?: ScoredGroup; dev?: ScoredGroup };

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

function renderMarkdown(j: Summary, scored: RunRecord[]): string {
  const lines: string[] = [];
  const usd = (n: number) => `$${n.toFixed(2)}`;
  const s = j.scored;
  const title = TITLE[j.suite];
  const passBar =
    j.suite === "link1"
      ? `Pass bar: zero silent misses across all ${s.expectedRuns} runs. ${s.passedRuns} of ${s.runs} runs passed, with ${s.silentMisses.length} silent misses.`
      : `Pass bar: every run takes the right path with a valid reading and no contradicted traps. ${s.passedRuns} of ${s.runs} runs passed.`;

  if (j.variant && j.status !== "INCOMPLETE") {
    lines.push(
      `# ${title} comparison run, not an official result: ${s.verdict}`,
      "",
      `The read on ${j.variant.model ?? "the read's model"} at ${j.variant.effort ?? "its"} effort ("${j.variant.label}"), with the same prompt, contract, answer key and judge as an official run (2026-11-28, docs/decisions/reading.md). It says how this setup does against the bar; it isn't the link-1 result.`,
      "",
      passBar,
      "",
    );
  } else if (j.rescore) {
    lines.push(
      `# ${title} RE-SCORE, not a new result: ${s.verdict}`,
      "",
      `Stored runs from ${j.rescore.of}, scored again offline with the current scorer. No API calls were made. The official result stays ${j.rescore.officialVerdict}. ${j.rescore.note}`,
      "",
      `${s.passedRuns} of ${s.runs} runs pass under the current scorer, with ${s.silentMisses.length} silent misses and ${s.contradictedTraps.length} contradicted traps.`,
      "",
    );
  } else if (j.status === "INCOMPLETE") {
    lines.push(
      `# ${title} eval: INCOMPLETE — not an official result`,
      "",
      `The run stopped early: ${j.incompleteReason}. Runs that finished are listed below for diagnosis only. Nothing here counts toward the bar. Fix the cause and rerun all ${s.expectedRuns}.`,
      "",
    );
  } else if (j.suite === "dev") {
    lines.push(
      `# Development check, not a holdout result: ${s.verdict}`,
      "",
      "Retired holdout charts only, scored against their frozen keys. These charts shaped a decision after they were seen, so this says nothing about how the read does on unseen charts.",
      "",
      passBar,
      "",
    );
  } else {
    lines.push(`# ${title} eval: ${s.verdict}`, "", passBar, "");
    if (j.promoted) lines.push(`Run as a comparison ("${j.promoted.from}") and made the official result afterwards: ${j.promoted.note}`, "");
  }
  if (j.suite === "holdout") {
    lines.push(
      j.skipped.length === 0
        ? "Retired holdout charts: none skipped."
        : `Retired holdout charts, skipped and not part of this result: ${j.skipped.map((r) => `${r.file} (${r.reason})`).join("; ")}`,
      "",
    );
  }
  if (j.follows) {
    lines.push(`Run after the official link-1 report ${j.follows}. Must-state notes in the holdout keys went to the judge as advisory pass conditions.`, "");
  }

  lines.push(
    "| | |",
    "| --- | --- |",
    `| Runs | ${s.runs} of ${s.expectedRuns} |`,
    `| Runs passed | ${s.passedRuns} |`,
    `| Silent misses | ${s.silentMisses.length} |`,
    `| Over-asks | ${s.overAsks.length} (of ${s.questions} questions) |`,
    `| Contradicted traps | ${s.contradictedTraps.length} |`,
    `| Unlisted traps (for review, not failures) | ${s.unlistedTraps.length} |`,
    `| Other failures | ${s.otherFailures.length} |`,
    `| Fallback-model runs | ${j.fallbackRuns.length} |`,
    `| Retried runs | ${j.retriedRuns.length} |`,
    `| Headlines within the rules (advisory) | ${j.headlines.withinRules} of ${j.headlines.checked} |`,
    `| Judge disagreements | ${j.judgeDisagreements.length} |`,
    `| Asserted a chart defect without asking (judge, advisory) | ${new Set(j.defectsAssertedWithoutAsking.map((d) => `${d.file}#${d.run}`)).size} runs |`,
    `| Spent | ${usd(j.cost.spentUsd)} (projected ${usd(j.cost.projectedUsd)}, budget ${usd(j.cost.budgetUsd)}) |`,
    "",
    "## Per chart",
    "",
    "| Chart | Runs passed | Silent misses | Questions per run | Over-asks |",
    "| --- | --- | --- | --- | --- |",
  );
  const files = [...new Set(scored.map((r) => r.file))];
  for (const file of files) {
    const runs = scored.filter((r) => r.file === file);
    lines.push(
      `| ${file} | ${runs.filter((r) => r.score.pass).length}/${runs.length} | ${runs.reduce((n, r) => n + r.score.silentMisses, 0)} | ${runs.map((r) => r.score.questionCount).join(", ")} | ${runs.reduce((n, r) => n + r.score.overAsks.length, 0)} |`,
    );
  }

  lines.push("", "## Silent misses", "");
  if (s.silentMisses.length === 0) lines.push("None.");
  for (const m of s.silentMisses) lines.push(`- ${m.file} #${m.run}, ${m.trap}: ${m.reason}`);

  lines.push("", "## Questions asked", "", "Every question a reading asked, by chart, as asked.", "");
  if (s.questionsAsked.length === 0) lines.push("None.");
  for (const file of [...new Set(s.questionsAsked.map((q) => q.file))]) {
    lines.push(`### ${file}`, "");
    for (const q of s.questionsAsked.filter((x) => x.file === file)) {
      lines.push(
        `- #${q.run} ${q.id} (${q.trap ?? "no trap"}): ${q.prompt} Choices: ${q.choices.map((c) => `"${c}"`).join(" / ")}. Best guess: "${q.bestGuess ?? "?"}".`,
      );
    }
    lines.push("");
  }

  lines.push("", "## Over-asking", "", "Allowed within the three-question cap, and reported as its own number.", "");
  if (s.overAsks.length === 0) lines.push("None.");
  for (const o of s.overAsks) lines.push(`- ${o.file} #${o.run}, question ${o.questionId} about ${o.trap}: ${o.reason}`);

  lines.push("", "## Contradicted traps", "", "A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.", "");
  if (s.contradictedTraps.length === 0) lines.push("None.");
  for (const t of s.contradictedTraps) {
    lines.push(`- ${t.file} #${t.run}, ${t.type}${t.axis ? ` on ${t.axis}` : ""}: ${t.reason}. Reading: ${t.detail}`);
  }

  lines.push("", "## Unlisted traps: for human review", "", "A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.", "");
  if (s.unlistedTraps.length === 0) lines.push("None.");
  for (const t of s.unlistedTraps) {
    lines.push(`- ${t.file} #${t.run}, ${t.type}${t.axis ? ` on ${t.axis}` : ""}: ${t.detail}`);
  }

  lines.push("", "## Other failures (wrong path, errors, contract violations)", "");
  if (s.otherFailures.length === 0) lines.push("None.");
  for (const f of s.otherFailures) lines.push(`- ${f.file} #${f.run}: ${f.failure}`);

  lines.push(
    "",
    "## Retried runs",
    "",
    "A read whose first attempt broke the contract is made again once; both attempts count toward spend. The run is scored on the retry.",
    "",
  );
  if (j.retriedRuns.length === 0) lines.push("None.");
  for (const r of j.retriedRuns) lines.push(`- ${r.file} #${r.run}: first attempt: ${r.firstFailure}; ${r.after}.`);

  lines.push(
    "",
    "## Headlines outside the rules (advisory)",
    "",
    "Adi's headline rules (2026-11-30, headlineFit): a headline and a subheading, two to three lines each at 1440, every number already in the claims or limits. Never part of pass or fail.",
    "",
  );
  if (j.headlines.misses.length === 0) lines.push("None.");
  for (const h of j.headlines.misses) lines.push(`- ${h.file} #${h.run}: ${h.problems.join("; ")}`);

  lines.push("", "## Runs a fallback model answered", "");
  if (j.fallbackRuns.length === 0) lines.push("None.");
  for (const f of j.fallbackRuns) lines.push(`- ${f.file} #${f.run}: ${f.model}`);

  lines.push(
    "",
    "## Asserted a chart defect without asking (judge, advisory)",
    "",
    "The reading says the chart's labels, marks or axes are wrong or inconsistent, and no question covers it. Advisory: it doesn't change pass or fail.",
    "",
  );
  if (j.defectsAssertedWithoutAsking.length === 0) lines.push("None.");
  for (const d of j.defectsAssertedWithoutAsking) lines.push(`- ${d.file} #${d.run}: "${d.quote}" (${d.why})`);

  lines.push(
    "",
    "## Judge disagreements: review before accepting",
    "",
    "The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.",
    "",
  );
  if (j.judgeDisagreements.length === 0) lines.push("None.");
  for (const d of j.judgeDisagreements) lines.push(`- ${d.file} #${d.run}: ${d.note}`);

  if (j.suite === "link1") {
    lines.push("", "## Not supported (outside the link-1 bar)", "");
    if (j.notSupported.length === 0) lines.push("No runs.");
    for (const n of j.notSupported) {
      lines.push(`- ${n.file} #${n.run}: ${n.pass ? "pass" : `FAIL (${n.failures.join("; ")})`}`);
    }
  }

  return `${lines.join("\n")}\n`;
}
