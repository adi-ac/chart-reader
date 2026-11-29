// The nine Real samples' stored readings on their recreated SVGs: each honours the contract,
// keeps its stored text exactly apart from the edits recorded in <name>.edits.json, and maps to
// the screen with no warnings (marks 44px apart at 320px, 28px inside a tight cluster, each beside
// its region).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { MARK_LAYOUT, type ReadingScreen, chartAlt, limitAnchor, toReadingScreen } from "@/lib/reading/screen";
import { validateReading } from "@/lib/reading/validate";
import { dropFinalPeriod, splitFirstSentence } from "@/components/ui/headline";
import metrics from "./headline-metrics.json";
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
// "Right next to", as placeMarks reaches for a spot beside a region: the mark's edge within one
// radius of it, so its center within a radius, the gap and another radius (28px at the 288px
// layout). Half a pixel for the positions' rounding.
const BESIDE = MARK_LAYOUT.markSize + MARK_LAYOUT.gap + 0.5;
// A limit's mark points at its trap's first evidence region, else its question's spotlight.
const limitRegion = (reading: (typeof RECREATED_READINGS)[number]["reading"], sourceId: string): Box | null =>
  limitAnchor(reading.limits.find((l) => l.id === sourceId)!, reading.chart, reading.questions);
const gapTo = (p: { x: number; y: number }, b: { x: number; y: number; width: number; height: number }) =>
  Math.hypot(Math.max(b.x * W - p.x * W, 0, p.x * W - (b.x + b.width) * W), Math.max(b.y * H - p.y * H, 0, p.y * H - (b.y + b.height) * H));

type Note = { id: string; mark: { x: number; y: number }; region: Box; regions: Box[]; claim: boolean };
// Every mark with what it points at: a claim's first evidence region (and all of them), a limit's
// trap or spotlight.
const marksAndRegions = (reading: (typeof RECREATED_READINGS)[number]["reading"], screen: Pick<ReadingScreen, "claims" | "limits">): Note[] => {
  const evidence = (sourceId: string) => reading.claims.find((c) => c.id === sourceId)?.evidence.map((e) => e.region) ?? [];
  return [
    ...screen.claims.map((c) => ({ id: c.id, mark: c.mark, region: evidence(c.sourceId)[0] ?? null, regions: evidence(c.sourceId), claim: true })),
    ...screen.limits.map((l) => {
      const region = l.mark ? limitRegion(reading, l.sourceId) : null;
      return { id: l.id, mark: l.mark, region, regions: region ? [region] : [], claim: false };
    }),
  ].filter((n): n is Note => !!n.mark && !!n.region);
};
const overlapping = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const boxGap = (a: Box, b: Box) =>
  Math.hypot(Math.max(a.x * W - (b.x + b.width) * W, 0, b.x * W - (a.x + a.width) * W), Math.max(a.y * H - (b.y + b.height) * H, 0, b.y * H - (a.y + a.height) * H));
// Beside one of its own regions and nearer it than any other claim's region (every one, however
// close): what a mark of a tight cluster is held to.
const seatedStrictly = (n: Note, notes: Note[]) => {
  const own = Math.min(...n.regions.map((g) => gapTo(n.mark, g)));
  const others = notes.filter((o) => o.claim && o !== n).flatMap((o) => o.regions).filter((g) => !n.regions.some((h) => overlapping(g, h)));
  return { own, beside: own <= BESIDE, nearest: others.find((g) => gapTo(n.mark, g) <= own) };
};

for (const { id, reading, avoid } of RECREATED_READINGS) {
  test(`${id}: honours the contract`, () => {
    assert.deepEqual(validateReading(reading), []);
  });

  test(`${id}: keeps the stored reading's text exactly, apart from its recorded edits`, () => {
    const stored = JSON.parse(readFileSync(`samples/${id}.reading.json`, "utf8")).reading;
    const file = `src/samples/recreated/${id}.edits.json`;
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
    const notes = marksAndRegions(reading, r.screen);
    for (const n of notes) {
      const others = notes.filter((o) => o.claim && o !== n && !overlapping(o.region, n.region));
      for (const o of others) assert.ok(gapTo(n.mark, o.region) > 0, `${id}: mark ${n.id} sits on mark ${o.id}'s region`);
      // Beside any of its own regions: a claim about two line ends may sit by either.
      const own = Math.min(...n.regions.map((g) => gapTo(n.mark, g)));
      if (own <= BESIDE) continue;
      assert.ok(
        r.placementNotes.some((note) => note.startsWith(`mark ${n.id}: sits `) && note.includes("off its region")),
        `${id}: mark ${n.id} is ${own.toFixed(1)}px from its region, with no placement note saying why`,
      );
      // Regions closer together than a mark is wide can't be told apart by where a mark sits, so
      // only farther ones are compared (a tight cluster's marks are held to more, below).
      for (const o of others)
        if (boxGap(n.region, o.region) >= MARK_LAYOUT.markSize)
          assert.ok(own < gapTo(n.mark, o.region), `${id}: mark ${n.id} is nearer mark ${o.id}'s region than its own`);
    }
  });

  // Marks closer than 44px (2026-11-28, Adi: option (b) for gaps item 42) only in a tight cluster:
  // claims whose regions are within a mark's width of each other, at least clusterApart (28px)
  // apart, each beside its own region and nearer it than any other claim's.
  test(`${id}: marks closer than ${MARK_LAYOUT.minApart}px are a tight cluster, each beside its own region`, () => {
    const r = toReadingScreen(reading, { image, avoid });
    assert.ok(r.ok);
    if (!r.ok) return;
    const notes = marksAndRegions(reading, r.screen);
    for (const a of notes)
      for (const b of notes) {
        if (a.id >= b.id) continue;
        const apart = Math.hypot((a.mark.x - b.mark.x) * W, (a.mark.y - b.mark.y) * H);
        if (apart >= MARK_LAYOUT.minApart - 0.5) continue;
        assert.ok(a.claim && b.claim, `${id}: marks ${a.id} and ${b.id} are ${apart.toFixed(1)}px apart and not both claims`);
        assert.ok(boxGap(a.region, b.region) < MARK_LAYOUT.markSize, `${id}: marks ${a.id} and ${b.id} are ${apart.toFixed(1)}px apart, but their regions aren't within a mark's width`);
        assert.ok(apart >= MARK_LAYOUT.clusterApart - 0.5, `${id}: marks ${a.id} and ${b.id} are ${apart.toFixed(1)}px apart`);
        for (const n of [a, b]) {
          const s = seatedStrictly(n, notes);
          assert.ok(s.beside, `${id}: mark ${n.id}, in a tight cluster, is ${s.own.toFixed(1)}px from its region`);
          assert.ok(!s.nearest, `${id}: mark ${n.id}, in a tight cluster, is as near another claim's region as its own`);
        }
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

// Gaps item 42 (closed 2026-11-28): the watchdog's 2026 line ends take four marks, seated as a tight
// cluster; every mark on it sits beside its own point, and none is as near another claim's.
test("pew-news-watchdog: every mark beside its own point, none nearer another claim's", () => {
  const { reading, avoid } = RECREATED_READINGS.find((r) => r.id === "pew-news-watchdog")!;
  const r = toReadingScreen(reading, { image, avoid });
  assert.ok(r.ok);
  if (!r.ok) return;
  const notes = marksAndRegions(reading, r.screen).filter((n) => n.claim);
  assert.equal(notes.length, reading.claims.length);
  for (const n of notes) {
    const s = seatedStrictly(n, notes);
    assert.ok(s.beside, `mark ${n.id} is ${s.own.toFixed(1)}px from its point`);
    assert.ok(!s.nearest, `mark ${n.id} is as near another claim's point as its own`);
  }
});

test("an axis-title edit refuses a reading whose title isn't the original", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "pew-tax-frustrations")!;
  assert.throws(() => applyEdits(reading, { edits: [{ axis: "x", field: "title", original: "something else", now: "x" }] }));
});


// Adi's headline rules (2026-11-30), on the Recreated headlines (reworked to them by hand; EIA's,
// unchanged, is the standard): a headline and a subheading, each two to three
// lines at 1440, and every number already in the reading. Lines are counted by wrapping the text
// into the reading header's 602px column at 1440 with the faces' own advance widths
// (headline-metrics.json, scripts/headline-metrics.mjs): the headline at 28px, the subheading at
// 16px. That matched the browser's line count for all 18 stored and reworked headlines and
// subheadings when it was written.
const COLUMN = 602;
function linesAt1440(text: string, role: "headline" | "subheading") {
  const m = metrics.roles[role];
  const size = role === "headline" ? 28 : 16;
  const width = (s: string) => [...s].reduce((sum, c) => sum + ((m.widths[c as keyof typeof m.widths] ?? 0.6) + m.tracking) * size, 0);
  let lines = 1;
  let line = 0;
  for (const word of text.split(" ")) {
    const w = width(word);
    if (line === 0) line = w;
    else if (line + width(" ") + w <= COLUMN) line += width(" ") + w;
    else {
      lines++;
      line = w;
    }
  }
  return lines;
}
// The numbers a text states: "$14,230", "3.5%", "2026", "Q3".
const numbers = (text: string) => text.match(/\$?\d+(?:,\d{3})*(?:\.\d+)?%?/g) ?? [];

for (const { id, reading } of RECREATED_READINGS) {
  test(`${id}: the headline and subheading are both there, two to three lines each at 1440`, () => {
    const [headline, subheading] = splitFirstSentence(reading.headline);
    assert.ok(subheading, `${id} has no subheading`);
    const h = linesAt1440(dropFinalPeriod(headline), "headline");
    const s = linesAt1440(subheading, "subheading");
    assert.ok(h >= 2 && h <= 3, `${id}: the headline is ${h} lines at 1440`);
    assert.ok(s >= 2 && s <= 3, `${id}: the subheading is ${s} lines at 1440`);
  });

  test(`${id}: every number in the headline and subheading is already in the reading`, () => {
    const source = [
      reading.chart.title,
      ...reading.claims.flatMap((c) => [c.text, ...c.evidence.map((e) => e.label)]),
      ...reading.limits.map((l) => l.text),
    ].join(" ");
    for (const n of numbers(reading.headline)) assert.ok(source.includes(n), `${id}: "${n}" isn't in its claims, limits or title`);
  });
}

test("EIA keeps its headline: it's the standard the others were reworked to", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "eia-electricity-losses")!;
  const stored = JSON.parse(readFileSync("samples/eia-electricity-losses.reading.json", "utf8")).reading;
  assert.equal(reading.headline, stored.headline);
});

test("a headline edit refuses a reading whose headline isn't the original", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "owid-china-income")!;
  assert.throws(() => applyEdits(reading, { edits: [{ field: "headline", original: "something else", now: "x" }] }));
});
