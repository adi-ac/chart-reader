// Runs every stored eval reading (eval/results/*/runs/*.json) through toReadingScreen and
// reports what maps cleanly and what doesn't. No model calls: it only reads files.
//
//   npm run screen:eval
//
// Each reading is mapped as it comes from the read, with every question open. It's mapped
// again with every question answered with its best guess and with every question skipped,
// to check that no answer state fails.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { Reading } from "../src/lib/reading/contract";
import { MARK_LAYOUT, limitAnchor, toReadingScreen, type Answers, type Point } from "../src/lib/reading/screen";
import type { Region } from "../src/lib/reading/contract";
import { validateReading } from "../src/lib/reading/validate";

const RESULTS = "eval/results";
const TEST_SET = "test-set";

/** An image's pixel size, read from a PNG's IHDR or a JPEG's SOF header. */
function imageSize(file: string): { width: number; height: number } {
  const b = readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const length = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  throw new Error(`no size in ${file}`);
}

type Run = { file: string; where: string; ok: boolean; reading: Reading | null };

const runs: Run[] = [];
for (const dir of readdirSync(RESULTS).sort()) {
  const runsDir = join(RESULTS, dir, "runs");
  if (!existsSync(runsDir)) continue;
  for (const f of readdirSync(runsDir).sort()) {
    const j = JSON.parse(readFileSync(join(runsDir, f), "utf8"));
    runs.push({ file: j.file, where: `${dir}/${f}`, ok: j.outcome.ok, reading: j.outcome.reading ?? null });
  }
}

const count = (m: Map<string, number>, k: string, n = 1) => m.set(k, (m.get(k) ?? 0) + n);
const failedRuns: string[] = [];
const byPath = new Map<string, number>();
const failures = new Map<string, number>();
const warningKinds = new Map<string, number>();
const warningsPerReading: number[] = [];
const invalid: string[] = [];
let read = 0;
let clean = 0;
let claims = 0;
let claimsNoRange = 0;
let regions = 0;
let regionsShown = 0;
let twoDigit = 0;
let split = 0;
let limitsPlaced = 0;
let limits = 0;
let answerStateFailures = 0;
// How far each mark's edge sits from the region it points at, in px at a 320px window.
const drift: number[] = [];
const driftReadings = new Set<string>();
function edgeGap(p: Point, r: Region, image: { width: number; height: number }) {
  const W = MARK_LAYOUT.chartWidth;
  const H = (W * image.height) / image.width;
  const x = p.x * W;
  const y = p.y * H;
  const dx = Math.max(r.x * W - x, 0, x - (r.x + r.width) * W);
  const dy = Math.max(r.y * H - y, 0, y - (r.y + r.height) * H);
  return Math.max(0, Math.hypot(dx, dy) - MARK_LAYOUT.markSize / 2);
}

for (const run of runs) {
  if (!run.ok || !run.reading) {
    failedRuns.push(run.where);
    continue;
  }
  const reading = run.reading;
  count(byPath, reading.path);
  const image = imageSize(join(TEST_SET, run.file));
  const result = toReadingScreen(reading, { image });
  if (!result.ok) {
    count(failures, result.reason);
    continue;
  }
  read++;
  if (reading.path !== "read") continue;
  const problems = validateReading(reading);
  if (problems.length) invalid.push(`${run.where}: ${problems.join("; ")}`);

  const { screen, warnings } = result;
  warningsPerReading.push(warnings.length);
  if (warnings.length === 0) clean++;
  for (const w of warnings) count(warningKinds, w.replace(/^mark \w+: /, "mark: ").replace(/\d+ pixels from the nearest/, "N pixels from the nearest"));

  claims += screen.claims.length;
  claimsNoRange += screen.claims.filter((c) => c.range === null).length;
  for (const c of reading.claims) {
    regions += c.evidence.length;
    const first = c.evidence[0];
    regionsShown += c.evidence.length === 0 ? 0 : 1 + (c.evidence.some((e) => e.kind === "range" && e !== first) ? 1 : 0);
  }
  const anchored: [Point | null, Region | null][] = [
    ...screen.claims.map((c, i): [Point | null, Region | null] => [c.mark, reading.claims[i].evidence[0]?.region ?? null]),
    ...screen.limits.map((l, i): [Point | null, Region | null] => [l.mark, limitAnchor(reading.limits[i], reading.chart, reading.questions)]),
  ];
  for (const [p, r] of anchored) {
    if (!p || !r) continue;
    const d = edgeGap(p, r, image);
    drift.push(d);
    if (d > MARK_LAYOUT.minApart) driftReadings.add(run.where);
  }
  if (screen.claims.length > 9) twoDigit++;
  if (screen.subheading) split++;
  limits += screen.limits.length;
  limitsPlaced += screen.limits.filter((l) => l.mark).length;

  // Every question answered with its best guess, then every one skipped: neither may fail.
  const best: Answers = Object.fromEntries(reading.questions.map((q) => [q.id, { choiceId: q.bestGuessChoiceId }]));
  const skipped: Answers = Object.fromEntries(reading.questions.map((q) => [q.id, "skipped" as const]));
  for (const answers of [best, skipped]) {
    if (!toReadingScreen(reading, { image, answers }).ok) answerStateFailures++;
  }
}

const lines = [
  `Stored runs: ${runs.length}. Failed runs (no reading): ${failedRuns.length}${failedRuns.length ? ` (${failedRuns.join(", ")})` : ""}.`,
  `Paths: ${[...byPath].map(([k, v]) => `${k} ${v}`).join(", ")}.`,
  `No screen: ${[...failures].map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`,
  `Read path mapped: ${read}. Clean (no warnings): ${clean}. With warnings: ${read - clean}.`,
  `Warnings per reading: median ${median(warningsPerReading)}, max ${Math.max(0, ...warningsPerReading)}.`,
  `Warnings by kind:`,
  ...[...warningKinds].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${v} × ${k}`),
  `Readings that break the contract's own rules (validateReading): ${invalid.length}.`,
  ...invalid.map((s) => `  ${s}`),
  `Answer states that failed (best guess / skipped): ${answerStateFailures}.`,
  `Claims: ${claims}; with no range text (first evidence unlabelled): ${claimsNoRange}.`,
  `Evidence regions: ${regions}; shown as a mark or a span: ${regionsShown}.`,
  `Limits: ${limits}; with a mark: ${limitsPlaced}; "Whole chart": ${limits - limitsPlaced}.`,
  `Marks: ${drift.length}. Gap from a mark's edge to its region at 320px: median ${median(drift).toFixed(0)}px, 90th percentile ${pct(drift, 0.9).toFixed(0)}px, max ${Math.max(...drift).toFixed(0)}px. ${drift.filter((d) => d <= MARK_LAYOUT.gap + 0.5).length} sit at the 2px gap; ${drift.filter((d) => d > MARK_LAYOUT.minApart).length} were pushed more than 44px away, in ${driftReadings.size} readings.`,
  `Readings with a subheading (headline split): ${split}. With 10 or more claims (two-digit marks): ${twoDigit}.`,
];
console.log(lines.join("\n"));

function pct(xs: number[], q: number) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0;
}

function median(xs: number[]) {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
