// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a choice is
// "read" by a stored reading. Delete src/app/proto with the prototype.
//
// The Samples grid (Adi, 2026-11-23 and 24): nine Statista charts, all CC BY-ND, shown unmodified
// with credit (test-set/README.md). Seven are test-set charts; two, heat records and food
// recalls, are from Adi's folder, outside the test set (samples/README.md). No Our World in Data
// charts, nothing from holdout/ (showing those would spoil the holdout) or not-supported/, and
// never the edited copies (cropped-legend_0273, blurry-photo_0330_simulated: private testing
// only). In Adi's order, below (2026-11-24): housing costs last, the tile hidden on tablets
// (2 × 4) and phones (1 × 8), so all nine show only at 3 × 3, from 1024px. The multi-chart image
// is third, so it shows at every width. Nvidia (truncated-axis-1) and travel insurance
// (missing-axis-2) were replaced on 2026-11-24.
//
// Each tile is read by file from its stored outcome. The seven test-set charts: run 1 of the
// link-1 run of 2026-11-15 20:22 (all passed every run; none asks a question), the multi-chart
// image's being "crop to a single chart" with a message, which ends on a plain stand-in until
// that failure path is designed (Flow.tsx, CropStandIn). The two from Adi's folder: one approved
// `npm run read` each on 2026-11-24, stored beside the image as *.reading.json, the same shape
// (ok, reading, meta). Heat records' claim c6 was corrected by hand (its "edits" field and
// samples/README.md quote the original); food recalls is as it came back.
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
import multiRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/multi-chart_0283.jpg__1.json";
import opioidsRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/stacked-1_0316.jpg__1.json";
import temuRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/stacked-2_0289.jpg__1.json";
import ebolaRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/truncated-axis-2_0324.jpg__1.json";
import dualImage from "../../../../test-set/dual-axis-1_0288.jpg";
import populationImage from "../../../../test-set/dual-axis-2_0308.jpg";
import housingImage from "../../../../test-set/missing-axis-1_0317.jpg";
import multiImage from "../../../../test-set/multi-chart_0283.jpg";
import opioidsImage from "../../../../test-set/stacked-1_0316.jpg";
import temuImage from "../../../../test-set/stacked-2_0289.jpg";
import ebolaImage from "../../../../test-set/truncated-axis-2_0324.jpg";
import foodRead from "../../../../samples/food-recalls_0322.reading.json";
import foodImage from "../../../../samples/food-recalls_0322.jpg";
import heatRead from "../../../../samples/heat-records_0323.reading.json";
import heatImage from "../../../../samples/heat-records_0323.jpg";
import type { Sample } from "./Flow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

type Outcome = ChartReading | CropToSingleChart;
// An eval run stores the read's outcome under "outcome"; `npm run read` prints the outcome itself.
const outcome = (run: { outcome: unknown }) => (run.outcome as { reading: Outcome }).reading;
const stored = (read: { reading: unknown }) => read.reading as Outcome;

// Statista charts are CC BY-ND: shown unmodified, with credit (test-set/README.md).
const STATISTA = "Statista, CC BY-ND";

const grid: Sample[] = [
  { id: "dual", name: "Air travel", note: "dual axes", image: dualImage, reading: outcome(dualRun), credit: STATISTA },
  { id: "population", name: "World population", note: "dual axes", image: populationImage, reading: outcome(populationRun), credit: STATISTA },
  // A crop outcome has no chart, so its name is the title printed on the image, for a screen reader.
  { id: "multi", name: "Political Polarization Particularly Strong in the U.S.", note: "multi-chart, crop", image: multiImage, reading: outcome(multiRun), credit: STATISTA },
  { id: "temu", name: "Cross-border e-commerce", note: "stacked areas", image: temuImage, reading: outcome(temuRun), credit: STATISTA },
  { id: "opioids", name: "Overdose deaths", note: "stacked areas", image: opioidsImage, reading: outcome(opioidsRun), credit: STATISTA },
  { id: "heat", name: "Heat records", note: "two lines, c6 corrected", image: heatImage, reading: stored(heatRead), credit: STATISTA },
  { id: "food", name: "Food recalls", note: "donut", image: foodImage, reading: stored(foodRead), credit: STATISTA },
  { id: "ebola", name: "Ebola deaths", note: "truncated axis", image: ebolaImage, reading: outcome(ebolaRun), credit: STATISTA },
  // Last: hidden under 1024px.
  { id: "housing", name: "Housing costs", note: "missing axis", image: housingImage, reading: outcome(housingRun), credit: STATISTA },
];

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness samples={[ferry, ...grid]} grid={grid} />;
}
