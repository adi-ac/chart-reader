// toReadingScreen: the contract reading → the reading screen. Run: npm run test:reading
import assert from "node:assert/strict";
import { test } from "node:test";
import { ferryAnswers, ferryReading } from "../../app/test-screen/ferry-reading";
import type { ChartReading, Claim, Limit, Reading, Region } from "./contract";
import { validateReading } from "./validate";
import { MARK_LAYOUT, chipWords, limitTag, placeMarks, toQuestionScreens, toReadingScreen, type Answers } from "./screen";

const image = { width: 560, height: 400 };

function screen(reading: Reading, answers: Answers = {}) {
  const r = toReadingScreen(reading, { image, answers });
  if (!r.ok) throw new Error(r.message);
  return r;
}

const region = (x: number, y: number, width: number, height: number): Region => ({ x, y, width, height });

const claim = (over: Partial<Claim> = {}): Claim => ({
  id: "c1",
  text: "A claim.",
  basis: "read",
  value: null,
  evidence: [{ kind: "point", region: region(0.4, 0.5, 0.02, 0.02), label: "2020, about 9" }],
  dependsOnQuestionIds: [],
  status: "clear",
  assumption: null,
  ...over,
});

const limit = (over: Partial<Limit> = {}): Limit => ({
  id: "l1",
  text: "A limit.",
  kind: "causation",
  trap: null,
  questionId: null,
  ...over,
});

// The ferry under other answers, so every answer state can be tried on claim c4 and limits A and B.
const withAnswers = (answers: Answers) => screen(ferryReading, answers).screen;

test("the ferry fixture honours the contract", () => {
  assert.deepEqual(validateReading(ferryReading), []);
});

test("the ferry maps to the screen with no warnings", () => {
  const { screen: s, warnings } = screen(ferryReading, ferryAnswers);
  assert.deepEqual(warnings, []);
  assert.equal(s.overline, "Dual-axis bar chart · 2019 to mid-⁠2025");
  assert.equal(s.headline, "The ferry carries about 26,500 riders a day, more than before its 2020 drop.");
  assert.equal(s.subheading, "The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing.");
  assert.deepEqual(s.claims.map((c) => c.id), ["1", "2", "3", "4"]);
  assert.deepEqual(s.limits.map((l) => l.id), ["A", "B", "C", "D", "E"]);
  assert.deepEqual(s.claims.map((c) => c.tag), ["read-off-chart", "calculated", "read-off-chart", "calculated"]);
  assert.deepEqual(s.limits.map((l) => l.tag), ["misleading-axis", "misleading-axis", "missing-context", "unchecked-value", "missing-context"]);
  assert.deepEqual(s.claims.map((c) => c.range), ["2019, about 24,000", "2020 to 2024", "2025, first half", "2019 fare, about $2.50"]);
  assert.deepEqual(s.limits.map((l) => l.range), [null, null, "Whole chart", "Whole chart", "Whole chart"]);
  assert.deepEqual(s.claims.map((c) => c.status), [
    null,
    null,
    { kind: "unconfirmed", words: "Unconfirmed: a half year against full years" },
    { kind: "question" },
  ]);
  assert.deepEqual(s.limits.map((l) => l.status), [
    { kind: "question" },
    { kind: "confirmed", words: "Confirmed: the fare axis starts at $2.00" },
    null,
    null,
    null,
  ]);
  assert.deepEqual(s.claims[1].span, ferryReading.claims[1].evidence[0].region);
  assert.equal(s.claims[0].span, undefined);
  assert.equal(s.claims[0].markDescription, "Claim 1: 2019, about 24,000");
  assert.equal(s.limits[0].markDescription, "Limit A");
  assert.equal(s.limits[2].markDescription, "Limit C covers the whole chart");
  assert.equal(
    s.alt,
    "Dual-axis bar chart titled City ferry: riders and fares. Average daily riders, blue, on the left axis, 0 to 30 thousand riders a day. Average fare, red, on the right axis, 2.00 to 3.50 dollars. 2019 to mid-2025.",
  );
});

test("a one-sentence headline has no subheading", () => {
  const s = screen({ ...ferryReading, headline: "Riders nearly tripled after 2020." }).screen;
  assert.equal(s.headline, "Riders nearly tripled after 2020.");
  assert.equal(s.subheading, null);
});

test("an open question shows on every note that depends on it", () => {
  const s = withAnswers({});
  assert.deepEqual(s.claims[3].status, { kind: "question" });
  assert.deepEqual(s.limits[1].status, { kind: "question" });
});

test("the best guess, answered, confirms the claims and limits that rest on it", () => {
  const s = withAnswers({ "q-line-axis": { choiceId: "right" }, "q-fare-start": { choiceId: "two" } });
  assert.deepEqual(s.claims[3].status, { kind: "confirmed", words: "Confirmed: the right axis, $2.00 to $3.50" });
  assert.deepEqual(s.limits[0].status, { kind: "confirmed", words: "Confirmed: the right axis, $2.00 to $3.50" });
});

test("a skipped question leaves the contract's status, and no chip on its limit", () => {
  const s = withAnswers({ "q-line-axis": "skipped" });
  assert.deepEqual(s.claims[3].status, { kind: "unconfirmed", words: "Unconfirmed: assumes the line uses the right axis" });
  assert.equal(s.limits[0].status, null);
});

test("an answer other than the best guess needs a re-read", () => {
  const r = toReadingScreen(ferryReading, { image, answers: { "q-line-axis": { choiceId: "left" } } });
  assert.equal(r.ok, false);
  assert.equal(!r.ok && r.reason, "needs_reread");
});

test("an answer to no question, or with no such choice, is refused", () => {
  const a = toReadingScreen(ferryReading, { image, answers: { nope: "skipped" } });
  const b = toReadingScreen(ferryReading, { image, answers: { "q-line-axis": { choiceId: "up" } } });
  assert.equal(!a.ok && a.reason, "bad_answer");
  assert.equal(!b.ok && b.reason, "bad_answer");
});

test("unreadable claims say so, whatever their questions", () => {
  const r: ChartReading = { ...ferryReading, claims: [claim({ status: "unreadable" })], questions: [] };
  assert.deepEqual(screen(r).screen.claims[0].status, { kind: "unreadable" });
});

test("only the read path has a screen", () => {
  const paths: Reading[] = [
    { path: "crop_to_single_chart", message: "Crop to one chart." },
    { path: "not_supported", detectedType: "map", message: "Not supported yet.", supported: ["bar"] },
    { path: "cant_read_reliably", reasons: ["too_blurry"], message: "Too blurry.", chart: null, claims: [], limits: [] },
  ];
  for (const p of paths) {
    const r = toReadingScreen(p, { image });
    assert.equal(!r.ok && r.reason, "no_screen_for_path");
  }
});

test("each limit kind has its tag, and nothing maps to Gap in data", () => {
  const cases: [Pick<Limit, "kind" | "trap">, string][] = [
    [{ kind: "trap", trap: "truncated_axis" }, "misleading-axis"],
    [{ kind: "trap", trap: "log_scale" }, "misleading-axis"],
    [{ kind: "trap", trap: "dual_axes" }, "misleading-axis"],
    [{ kind: "trap", trap: "stacked" }, "misleading-axis"],
    [{ kind: "trap", trap: "missing_axis_or_units" }, "missing-context"],
    [{ kind: "trap", trap: null }, "misleading-axis"],
    [{ kind: "missing_units", trap: null }, "missing-context"],
    [{ kind: "missing_time_range", trap: "missing_axis_or_units" }, "missing-context"],
    [{ kind: "causation", trap: null }, "missing-context"],
    [{ kind: "data_caveat", trap: null }, "missing-context"],
    [{ kind: "assumption", trap: null }, "unchecked-value"],
    [{ kind: "unreadable", trap: "missing_axis_or_units" }, "unchecked-value"],
  ];
  for (const [l, tag] of cases) assert.equal(limitTag(l), tag, `${l.kind}/${l.trap}`);
});

test("a limit points at its trap's evidence, else its question's spotlight, else nowhere", () => {
  const spot = region(0.1, 0.6, 0.05, 0.05);
  const r: ChartReading = {
    ...ferryReading,
    questions: [{ ...ferryReading.questions[1], id: "q", spotlight: spot }],
    claims: [claim()],
    limits: [limit({ id: "l1", kind: "trap", trap: "truncated_axis" }), limit({ id: "l2", kind: "assumption", questionId: "q" }), limit({ id: "l3" })],
  };
  const [a, b, c] = screen(r).screen.limits;
  assert.ok(a.mark && b.mark);
  assert.equal(c.mark, null);
  assert.equal(c.range, "Whole chart");
  // B sits just above the spotlight, centered on it.
  assert.ok(Math.abs(b.mark.x - 0.125) < 0.001);
  assert.ok(b.mark.y < 0.6);
});

test("chip words lose a final period and lowercase only a common opening word", () => {
  assert.equal(chipWords("Assumes the axis starts at 0."), "assumes the axis starts at 0");
  assert.equal(chipWords("The printed labels give the 2025 values."), "the printed labels give the 2025 values");
  assert.equal(chipWords("Amazon's share is read as a band."), "Amazon's share is read as a band");
  assert.equal(chipWords("UK figures only"), "UK figures only");
  assert.equal(chipWords("2026 is a partial year."), "2026 is a partial year");
  assert.equal(chipWords("Values are rough..."), "values are rough...");
});

// ── Placement ───────────────────────────────────────────────────────────────

const W = MARK_LAYOUT.chartWidth;
const H = (W * image.height) / image.width;
const px = (p: { x: number; y: number }) => ({ x: p.x * W, y: p.y * H });
const gapPx = MARK_LAYOUT.markSize / 2 + MARK_LAYOUT.gap;

test("a mark sits just above its region, centered on it", () => {
  const [p] = placeMarks([region(0.4, 0.5, 0.1, 0.2)], image, ["1"], []);
  const q = px(p!);
  assert.ok(Math.abs(q.x - 0.45 * W) < 0.01);
  assert.ok(Math.abs(q.y - (0.5 * H - gapPx)) < 0.05);
});

test("with no room above, it sits just below", () => {
  const [p] = placeMarks([region(0.4, 0.02, 0.1, 0.1)], image, ["1"], []);
  assert.ok(Math.abs(px(p!).y - (0.12 * H + gapPx)) < 0.05);
});

test("marks are kept 44 pixels apart in a 320-pixel window, and off their own regions", () => {
  // Eight claims pointing at one spot, as model readings often do.
  const r = region(0.45, 0.45, 0.04, 0.04);
  const warnings: string[] = [];
  const points = placeMarks(Array(8).fill(r), image, ["1", "2", "3", "4", "5", "6", "7", "8"], warnings).map((p) => px(p!));
  assert.deepEqual(warnings, []);
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      assert.ok(Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) >= MARK_LAYOUT.minApart - 0.01, `${i} and ${j}`);
    }
    const b = { x: r.x * W, y: r.y * H, w: r.width * W, h: r.height * H };
    const dx = Math.max(b.x - points[i].x, 0, points[i].x - (b.x + b.w));
    const dy = Math.max(b.y - points[i].y, 0, points[i].y - (b.y + b.h));
    assert.ok(Math.hypot(dx, dy) >= MARK_LAYOUT.markSize / 2 - 0.01, `mark ${i} sits on its region`);
  }
});

test("when the image is full, it warns instead of failing", () => {
  const warnings: string[] = [];
  const tiny = { width: 400, height: 40 };
  placeMarks(Array(30).fill(region(0.5, 0.5, 0.01, 0.01)), tiny, Array(30).fill("x"), warnings);
  assert.ok(warnings.some((w) => w.includes("44 pixels")));
});

// ── The questions page ───────────────────────────────────────────────────────

test("the ferry's questions come in the contract's order, labelled, best guess first", () => {
  const qs = toQuestionScreens(ferryReading);
  assert.deepEqual(
    qs.map((q) => [q.id, q.label, q.choices[0].id, q.bestGuess.id]),
    [
      ["q-line-axis", "Question 1", "right", "right"],
      ["q-fare-start", "Question 2", "two", "two"],
    ],
  );
  assert.deepEqual(qs[0].spotlight, ferryReading.questions[0].spotlight);
  assert.equal(qs[1].prompt, "Does the fare axis start at $2.00 or at 0?");
});

test("a best guess that isn't first in the contract moves to the front; the rest keep their order", () => {
  const q = ferryReading.questions[0];
  const reading: ChartReading = {
    ...ferryReading,
    questions: [{ ...q, choices: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }], bestGuessChoiceId: "c" }],
  };
  assert.deepEqual(toQuestionScreens(reading)[0].choices.map((c) => c.id), ["c", "a", "b"]);
});

test("a reading that asks nothing, or isn't a read, has no questions", () => {
  assert.deepEqual(toQuestionScreens({ ...ferryReading, questions: [] }), []);
  assert.deepEqual(toQuestionScreens({ path: "crop_to_single_chart", message: "Crop to one chart." }), []);
});

// The Walkthrough's band (2026-12-02): each note says what it's about on the chart.
test("each note carries its areas: a claim's evidence regions, a limit's anchor, none for the whole chart", () => {
  const { screen: s } = screen(ferryReading, ferryAnswers);
  if (ferryReading.path !== "read") throw new Error("the ferry is a read");
  s.claims.forEach((c, i) => assert.deepEqual(c.areas, ferryReading.claims[i].evidence.map((e) => e.region)));
  for (const l of s.limits) {
    if (l.mark) assert.equal(l.areas.length, 1, `limit ${l.id} points somewhere, so it has one area`);
    else assert.deepEqual(l.areas, [], `limit ${l.id} covers the whole chart`);
  }
});
