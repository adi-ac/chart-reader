// A stored reading of a Real sample, on its recreated SVG. The text is the
// stored reading's, unchanged (Adi's hand edits included); only the regions are new, measured off
// the recreated SVG by draw.py (<name>.regions.json, in its 560 × 400 pixels). Where the redrawn
// chart makes part of a stored reading untrue, <name>.edits.json records the edit, with the
// original and why, and recreate applies it: deleting a limit ("limit", "now": null), or
// rewording an axis's title ("axis", "field": "title", "original", "now").
//
// A third kind, "field": "headline" (2026-11-30, Adi), rewrites the headline and its subheading
// (the reading's headline field: its first sentence is the headline, the rest the subheading) to
// Adi's editorial rules: both present, complete sentences, two to three lines each at 1440, every
// fact already in the reading's claims or limits. It's applied only when asked (headlines: true):
// the workbench's "Headlines: Reworked" shows it; "/" keeps the stored text until Adi approves.
import type { ChartReading, Region } from "@/lib/reading/contract";
import type { MarkAvoid } from "@/lib/reading/screen";

type Px = number[];
export type Regions = { claims: Record<string, Px[]>; traps: Px[][]; text: { header: Px[]; other: Px[] } };
type LimitEdit = { limit: string; now: null };
type AxisTitleEdit = { axis: string; field: "title"; original: string; now: string };
type HeadlineEdit = { field: "headline"; original: string; now: string };
export type Edits = { edits: (LimitEdit | AxisTitleEdit | HeadlineEdit)[] };
export type EditOptions = { headlines?: boolean };

/** The stored reading with the recreated chart's edits applied: deleted limits, reworded axis titles,
 *  and, with headlines: true, the reworked headline and subheading. */
export function applyEdits(stored: ChartReading, edits?: Edits, { headlines = false }: EditOptions = {}): ChartReading {
  if (!edits) return stored;
  let headline = stored.headline;
  for (const e of edits.edits) {
    if (!("field" in e) || e.field !== "headline") continue;
    // The original must match, so an edit can't silently apply to a reading that changed.
    if (e.original !== stored.headline) throw new Error(`The headline isn't "${e.original}"`);
    if (headlines) headline = e.now;
  }
  const gone = new Set(edits.edits.flatMap((e) => ("limit" in e ? [e.limit] : [])));
  for (const id of gone) if (!stored.limits.some((l) => l.id === id)) throw new Error(`No limit ${id} to delete`);
  let axes = stored.chart.axes;
  for (const e of edits.edits) {
    if (!("axis" in e)) continue;
    const axis = axes.find((a) => a.id === e.axis);
    // The original must match, so an edit can't silently apply to a reading that changed.
    if (!axis || axis.title !== e.original) throw new Error(`Axis ${e.axis}'s title isn't "${e.original}"`);
    axes = axes.map((a) => (a.id === e.axis ? { ...a, title: e.now } : a));
  }
  return { ...stored, headline, chart: { ...stored.chart, axes }, limits: stored.limits.filter((l) => !gone.has(l.id)) };
}

const box = ([x, y, width, height]: Px): Region => ({ x: x / 560, y: y / 400, width: width / 560, height: height / 400 });

/** The chart's printed text, for mark placement: the header's boxes and the rest (draw.py). */
export function textAvoid(regions: Regions): MarkAvoid {
  return { header: regions.text.header.map(box), text: regions.text.other.map(box) };
}

export function recreate(stored: ChartReading, regions: Regions, edits?: Edits, options?: EditOptions): ChartReading {
  stored = applyEdits(stored, edits, options);
  // These readings ask nothing; a question's spotlight would need measuring too.
  if (stored.questions.length > 0) throw new Error("A stored reading with questions needs its spotlights measured");
  const claims = stored.claims.map((c) => {
    const r = regions.claims[c.id];
    if (!r || r.length !== c.evidence.length) throw new Error(`Claim ${c.id}: ${r?.length ?? 0} regions for ${c.evidence.length} evidence`);
    return { ...c, evidence: c.evidence.map((e, i) => ({ ...e, region: box(r[i]) })) };
  });
  if (regions.traps.length !== stored.chart.traps.length) throw new Error("Trap regions don't match the traps");
  const traps = stored.chart.traps.map((t, i) => {
    const r = regions.traps[i];
    if (r.length !== t.evidence.length) throw new Error(`Trap ${t.type}: ${r.length} regions for ${t.evidence.length} evidence`);
    return { ...t, evidence: r.map(box) };
  });
  return { ...stored, chart: { ...stored.chart, traps }, claims };
}
