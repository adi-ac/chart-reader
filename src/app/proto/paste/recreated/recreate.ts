// PROTOTYPE (2026-11-26): a stored reading of a Real sample, on its recreated SVG. The text is the
// stored reading's, unchanged (Adi's hand edits included); only the regions are new, measured off
// the recreated SVG by draw.py (<name>.regions.json, in its 560 × 400 pixels). Delete with
// src/app/proto.
import type { ChartReading, Region } from "@/lib/reading/contract";

type Px = number[];
export type Regions = { claims: Record<string, Px[]>; traps: Px[][] };

const box = ([x, y, width, height]: Px): Region => ({ x: x / 560, y: y / 400, width: width / 560, height: height / 400 });

export function recreate(stored: ChartReading, regions: Regions): ChartReading {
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
