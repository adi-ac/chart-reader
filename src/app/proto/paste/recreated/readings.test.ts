// The nine Real samples' stored readings on their recreated SVGs: each honours the contract,
// keeps its stored text exactly apart from the edits recorded in <name>.edits.json, and maps to
// the screen with no warnings (marks 44px apart at 320px, each beside its region).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { MARK_LAYOUT, chartAlt, limitAnchor, toReadingScreen } from "@/lib/reading/screen";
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
type Box = { x: number; y: number; width: number; height: number };
// Known, and open (gaps.md, item 42; the same before 2026-11-28's fix): the Pew watchdog's line-end
// marks 1, 3, 4 and 5 point at three spots within 21px of each other in the chart's top-right
// corner, under its header. At the 288px layout there's no room for all four 44px apart and each
// nearer its own spot than mark 7's, so 3, 4 and 5 land nearer mark 7's point.
const CROWDED = new Set(["pew-news-watchdog 3", "pew-news-watchdog 4", "pew-news-watchdog 5"]);
// "Right next to", as placeMarks reaches for a spot beside a region: the mark's edge within one
// radius of it, so its center within a radius, the gap and another radius (28px at the 288px
// layout). Half a pixel for the positions' rounding.
const BESIDE = MARK_LAYOUT.markSize + MARK_LAYOUT.gap + 0.5;
// A limit's mark points at its trap's first evidence region, else its question's spotlight.
const limitRegion = (reading: (typeof RECREATED_READINGS)[number]["reading"], sourceId: string): Box | null =>
  limitAnchor(reading.limits.find((l) => l.id === sourceId)!, reading.chart, reading.questions);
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

  // Each mark sits on or right next to what it describes (2026-11-28, Adi's Pew tax bug): its
  // center within BESIDE of its note's region, and never on another claim's region that doesn't
  // overlap its own (on stacked rows, "just below the 61 bar" was the 60 bar). A mark that had to
  // give way further (two notes pointing at one spot can't both be beside it and 44px apart) is
  // allowed only where placeMarks says so in a placement note, and only nearer its own region than
  // any other claim's, so it can't read as another row's.
  test(`${id}: every mark sits on or beside its own region, not on another claim's`, () => {
    const r = toReadingScreen(reading, { image, avoid });
    assert.ok(r.ok);
    if (!r.ok) return;
    const claimRegion = (sourceId: string) => reading.claims.find((c) => c.id === sourceId)?.evidence[0]?.region ?? null;
    const claims = r.screen.claims.map((c) => ({ id: c.id, mark: c.mark, region: claimRegion(c.sourceId), claim: true }));
    const notes = [
      ...claims,
      ...r.screen.limits.map((l) => ({ id: l.id, mark: l.mark, region: l.mark ? limitRegion(reading, l.sourceId) : null, claim: false })),
    ].filter((n): n is { id: string; mark: { x: number; y: number }; region: Box; claim: boolean } => !!n.mark && !!n.region);
    const overlaps = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    for (const n of notes) {
      const others = notes.filter((o) => o.claim && o !== n && !overlaps(o.region, n.region));
      for (const o of others) assert.ok(gapTo(n.mark, o.region) > 0, `${id}: mark ${n.id} sits on mark ${o.id}'s region`);
      const own = gapTo(n.mark, n.region);
      if (own <= BESIDE) continue;
      assert.ok(
        r.placementNotes.some((note) => note.startsWith(`mark ${n.id}: sits `) && note.includes("off its region")),
        `${id}: mark ${n.id} is ${own.toFixed(1)}px from its region, with no placement note saying why`,
      );
      // Regions closer together than a mark is wide (the Pew watchdog's line ends, 10px apart)
      // can't be told apart by where a mark sits, so only farther ones are compared.
      const boxGap = (a: Box, b: Box) =>
        Math.hypot(Math.max(a.x * W - (b.x + b.width) * W, 0, b.x * W - (a.x + a.width) * W), Math.max(a.y * H - (b.y + b.height) * H, 0, b.y * H - (a.y + a.height) * H));
      for (const o of others)
        if (boxGap(n.region, o.region) >= MARK_LAYOUT.markSize && !CROWDED.has(`${id} ${n.id}`))
          assert.ok(own < gapTo(n.mark, o.region), `${id}: mark ${n.id} is nearer mark ${o.id}'s region than its own`);
    }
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

