// PROTOTYPE (2026-11-26): a stored reading of a Real sample, on its recreated SVG. The text is the
// stored reading's, unchanged (Adi's hand edits included); only the regions are new, measured off
// the recreated SVG by draw.py (<name>.regions.json, in its 560 × 400 pixels). Where the redrawn
// chart makes part of a stored reading untrue, <name>.edits.json records the edit (so far only
// deleting a limit: "now": null) and recreate applies it. Delete with src/app/proto.
import type { ChartReading, Region } from "@/lib/reading/contract";
import type { MarkAvoid } from "@/lib/reading/screen";

type Px = number[];
export type Regions = { claims: Record<string, Px[]>; traps: Px[][]; text: { header: Px[]; other: Px[] } };
export type Edits = { edits: { limit: string; now: null }[] };

/** The stored reading with the recreated chart's edits applied: so far, deleted limits. */
export function applyEdits(stored: ChartReading, edits?: Edits): ChartReading {
  if (!edits) return stored;
  const gone = new Set(edits.edits.filter((e) => e.now === null).map((e) => e.limit));
  for (const id of gone) if (!stored.limits.some((l) => l.id === id)) throw new Error(`No limit ${id} to delete`);
  return { ...stored, limits: stored.limits.filter((l) => !gone.has(l.id)) };
}

const box = ([x, y, width, height]: Px): Region => ({ x: x / 560, y: y / 400, width: width / 560, height: height / 400 });

/** The chart's printed text, for mark placement: the header's boxes and the rest (draw.py). */
export function textAvoid(regions: Regions): MarkAvoid {
  return { header: regions.text.header.map(box), text: regions.text.other.map(box) };
}

export function recreate(stored: ChartReading, regions: Regions, edits?: Edits): ChartReading {
  stored = applyEdits(stored, edits);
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
