// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a choice is
// "read" by a stored reading. Delete src/app/proto with the prototype.
//
// The Samples grid (Adi, 2026-11-23): nine Statista test-set charts, all CC BY-ND, shown
// unmodified with credit (test-set/README.md). No Our World in Data charts, nothing from
// holdout/ (showing those would spoil the holdout) or not-supported/, and never the edited copies
// (cropped-legend_0273, blurry-photo_0330_simulated: private testing only). In Adi's order:
// the two truncated axes, the two stacked areas, the two missing axes, the two dual axes, then
// the multi-chart image last. 3 × 3 from 1024px; on tablets (2 × 4) and phones (1 × 8) the ninth,
// the multi-chart image, is hidden.
//
// Each tile is read with its own stored outcome, by file, from run 1 of the link-1 run of
// 2026-11-15 20:22. Eight are readings (none asks a question; all passed every run). The
// multi-chart image's is "crop to a single chart" with a message, which ends on a plain stand-in
// until that failure path is designed (Flow.tsx, CropStandIn).
//
// Outside the grid, the ferry (sample-chart.svg, written by hand, 2 questions) is what any other
// image is read as, and what the panel's "Reading" hold shows.
import type { Metadata } from "next";
import ferryImage from "@/app/components/sample-chart.svg";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ChartReading, CropToSingleChart } from "@/lib/reading/contract";
import dualRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/dual-axis-1_0288.jpg__1.json";
import populationRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/dual-axis-2_0308.jpg__1.json";
import housingRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/missing-axis-1_0317.jpg__1.json";
import travelRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/missing-axis-2_0274.jpg__1.json";
import multiRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/multi-chart_0283.jpg__1.json";
import opioidsRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/stacked-1_0316.jpg__1.json";
import temuRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/stacked-2_0289.jpg__1.json";
import nvidiaRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/truncated-axis-1_0269.jpg__1.json";
import ebolaRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/truncated-axis-2_0324.jpg__1.json";
import dualImage from "../../../../test-set/dual-axis-1_0288.jpg";
import populationImage from "../../../../test-set/dual-axis-2_0308.jpg";
import housingImage from "../../../../test-set/missing-axis-1_0317.jpg";
import travelImage from "../../../../test-set/missing-axis-2_0274.jpg";
import multiImage from "../../../../test-set/multi-chart_0283.jpg";
import opioidsImage from "../../../../test-set/stacked-1_0316.jpg";
import temuImage from "../../../../test-set/stacked-2_0289.jpg";
import nvidiaImage from "../../../../test-set/truncated-axis-1_0269.jpg";
import ebolaImage from "../../../../test-set/truncated-axis-2_0324.jpg";
import type { Sample } from "./Flow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

type Outcome = ChartReading | CropToSingleChart;
const outcome = (run: { outcome: unknown }) => (run.outcome as { reading: Outcome }).reading;

// Statista charts are CC BY-ND: shown unmodified, with credit (test-set/README.md).
const STATISTA = "Statista, CC BY-ND";

const grid: Sample[] = [
  { id: "nvidia", name: "Nvidia shares", note: "truncated axis", image: nvidiaImage, reading: outcome(nvidiaRun), credit: STATISTA },
  { id: "ebola", name: "Ebola deaths", note: "truncated axis", image: ebolaImage, reading: outcome(ebolaRun), credit: STATISTA },
  { id: "opioids", name: "Overdose deaths", note: "stacked areas", image: opioidsImage, reading: outcome(opioidsRun), credit: STATISTA },
  { id: "temu", name: "Cross-border e-commerce", note: "stacked areas", image: temuImage, reading: outcome(temuRun), credit: STATISTA },
  { id: "housing", name: "Housing costs", note: "missing axis", image: housingImage, reading: outcome(housingRun), credit: STATISTA },
  { id: "travel", name: "Travel insurance", note: "missing axis", image: travelImage, reading: outcome(travelRun), credit: STATISTA },
  { id: "dual", name: "Air travel", note: "dual axes", image: dualImage, reading: outcome(dualRun), credit: STATISTA },
  { id: "population", name: "World population", note: "dual axes", image: populationImage, reading: outcome(populationRun), credit: STATISTA },
  // Last, and hidden under 1024px. A crop outcome has no chart, so its name is the title printed
  // on the image, for a screen reader.
  { id: "multi", name: "Political Polarization Particularly Strong in the U.S.", note: "multi-chart, crop", image: multiImage, reading: outcome(multiRun), credit: STATISTA },
];

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness samples={[ferry, ...grid]} grid={grid} />;
}
