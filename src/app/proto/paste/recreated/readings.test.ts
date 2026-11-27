// The nine Real samples' stored readings on their recreated SVGs: each honours the contract,
// keeps its stored text exactly apart from the edits recorded in <name>.edits.json, and maps to
// the screen with no warnings (marks 44px apart at 320px, each beside its region).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { MARK_LAYOUT, chartAlt, toReadingScreen } from "@/lib/reading/screen";
import { validateReading } from "@/lib/reading/validate";
import { applyEdits } from "./recreate";
import { RECREATED_READINGS } from "./readings";

const image = { width: 560, height: 400 };
// Everything but the regions, to compare with the stored reading.
const words = (r: unknown) => JSON.stringify(r, (k, v) => (k === "region" || k === "evidence" && Array.isArray(v) && v.every((e) => "x" in e) ? undefined : v));

// A mark at the 288px layout (screen.ts, MARK_LAYOUT) against a box in fractions of the image:
// how far its center is from the box, in those pixels.
const W = MARK_LAYOUT.chartWidth;
const H = (W * image.height) / image.width;
const gapTo = (p: { x: number; y: number }, b: { x: number; y: number; width: number; height: number }) =>
  Math.hypot(Math.max(b.x * W - p.x * W, 0, p.x * W - (b.x + b.width) * W), Math.max(b.y * H - p.y * H, 0, p.y * H - (b.y + b.height) * H));

for (const { id, reading, avoid } of RECREATED_READINGS) {
  test(`${id}: honours the contract`, () => {
    assert.deepEqual(validateReading(reading), []);
  });

  test(`${id}: keeps the stored reading's text exactly, apart from its recorded edits`, () => {
    const stored = JSON.parse(readFileSync(`samples/${id}.reading.json`, "utf8")).reading;
    const file = `src/app/proto/paste/recreated/${id}.edits.json`;
    const edits = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
    assert.equal(words(reading), words(applyEdits(stored, edits)));
  });

  test(`${id}: maps to the screen with no warnings, its marks placed around the chart's own text`, () => {
    const r = toReadingScreen(reading, { image, avoid });
    assert.ok(r.ok, id);
    if (r.ok) assert.deepEqual(r.warnings, [], id);
  });

  // The header (title, subtitle, logo, legend) is never under a mark (2026-11-26).
  test(`${id}: no mark covers a header box`, () => {
    const r = toReadingScreen(reading, { image, avoid });
    assert.ok(r.ok);
    if (!r.ok) return;
    const marks = [...r.screen.claims, ...r.screen.limits].filter((m) => m.mark);
    for (const m of marks)
      for (const b of avoid.header) assert.ok(gapTo(m.mark!, b) >= MARK_LAYOUT.markSize / 2 - 1e-6, `mark ${m.id} covers the header box at ${JSON.stringify(b)}`);
  });
}

// Pew tax's subtitle lost its blank (2026-11-27), so the Recreated reading's x axis title, which
// quotes it, is edited to match; the stored reading, which Real samples uses, keeps the blank
// (pew-tax-frustrations.edits.json). The description doesn't name axis titles today; the check on
// it guards against one creeping in.
test("pew-tax-frustrations: the x axis title has the recreated subtitle's wording, and the description no blank", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "pew-tax-frustrations")!;
  assert.equal(reading.chart.axes.find((a) => a.id === "x")!.title, "% who say each bothers them about the federal tax system");
  assert.doesNotMatch(chartAlt(reading.chart), /_/);
  const stored = JSON.parse(readFileSync("samples/pew-tax-frustrations.reading.json", "utf8")).reading;
  assert.equal(stored.chart.axes.find((a: { id: string }) => a.id === "x").title, "% who say each bothers them ___ about the federal tax system");
});

test("an axis-title edit refuses a reading whose title isn't the original", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "pew-tax-frustrations")!;
  assert.throws(() => applyEdits(reading, { edits: [{ axis: "x", field: "title", original: "something else", now: "x" }] }));
});

