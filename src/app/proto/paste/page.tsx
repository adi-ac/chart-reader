// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a choice is
// "read" by a stored reading. Delete src/app/proto with the prototype.
//
// The Samples grid: test-set charts only, publishable ones, outside holdout/ (showing those
// would spoil the holdout) and not-supported/, never the edited copies (cropped-legend_0273,
// blurry-photo_0330_simulated: private testing only) and no blurry photo (test-set/README.md).
// That leaves 10 with a stored reading the flow can show, so the grid holds 6 and Load more has
// nothing to add until Adi decides (fewer samples, retire holdout charts, or add CC BY charts).
// One per trap, both Our World in Data charts. Each tile is read with its own stored reading, by
// file, from the link-1 run of 2026-11-15 20:22: run 3 for the two log scales (1 question each),
// run 1 for the rest (no questions).
//
// Outside the grid, the ferry (sample-chart.svg, written by hand, 2 questions) is what any other
// image is read as, and what the panel's "Reading" hold shows.
import type { Metadata } from "next";
import ferryImage from "@/app/components/sample-chart.svg";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ChartReading } from "@/lib/reading/contract";
import dualRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/dual-axis-1_0288.jpg__1.json";
import solarRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/log-scale-1_owid-solar-pv-prices.png__3.json";
import lifeRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/log-scale-2_owid-life-expectancy-vs-gdp.png__3.json";
import housingRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/missing-axis-1_0317.jpg__1.json";
import opioidsRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/stacked-1_0316.jpg__1.json";
import nvidiaRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/truncated-axis-1_0269.jpg__1.json";
import dualImage from "../../../../test-set/dual-axis-1_0288.jpg";
import solarImage from "../../../../test-set/log-scale-1_owid-solar-pv-prices.png";
import lifeImage from "../../../../test-set/log-scale-2_owid-life-expectancy-vs-gdp.png";
import housingImage from "../../../../test-set/missing-axis-1_0317.jpg";
import opioidsImage from "../../../../test-set/stacked-1_0316.jpg";
import nvidiaImage from "../../../../test-set/truncated-axis-1_0269.jpg";
import type { Sample } from "./Flow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

const reading = (run: { outcome: unknown }) => (run.outcome as { reading: ChartReading }).reading;

// Credits as test-set/README.md asks: Statista charts are CC BY-ND (shown unmodified, with
// credit), Our World in Data charts CC BY.
const STATISTA = "Statista, CC BY-ND";
const OWID = "Our World in Data, CC BY";

const grid: Sample[] = [
  { id: "solar", name: "Solar prices", note: "log scale, 1q", image: solarImage, reading: reading(solarRun), credit: OWID },
  { id: "dual", name: "Air travel", note: "dual axes, 0q", image: dualImage, reading: reading(dualRun), credit: STATISTA },
  { id: "nvidia", name: "Nvidia shares", note: "truncated axis, 0q", image: nvidiaImage, reading: reading(nvidiaRun), credit: STATISTA },
  { id: "opioids", name: "Overdose deaths", note: "stacked areas, 0q", image: opioidsImage, reading: reading(opioidsRun), credit: STATISTA },
  { id: "housing", name: "Housing costs", note: "missing axis, 0q", image: housingImage, reading: reading(housingRun), credit: STATISTA },
  { id: "life", name: "Life expectancy", note: "log scale, 1q", image: lifeImage, reading: reading(lifeRun), credit: OWID },
];

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness samples={[ferry, ...grid]} grid={grid} />;
}
