// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a paste is
// "read" by one of four stored readings, picked by the image's size:
// - the ferry (sample-chart.svg, 560 × 400), written by hand: 2 questions
// - solar module prices, a log scale (test set, 2160 × 2160), link-1 run of 2026-11-15 20:22,
//   run 3: 1 question
// - renewables, a blurry photo (test set, 1200 × 900), the same run, run 3: 1 question, printed
//   labels or line ends
// - Nvidia's share price, a truncated axis (test set, 1200 × 1200), the same run, run 1:
//   no questions, so straight to the reading
// Any other image is read as the ferry. Delete src/app/proto with the prototype.
import type { Metadata } from "next";
import ferryImage from "@/app/components/sample-chart.svg";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ChartReading } from "@/lib/reading/contract";
import blurryRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/blurry-photo_0330_simulated.jpg__3.json";
import solarRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/log-scale-1_owid-solar-pv-prices.png__3.json";
import nvidiaRun from "../../../../eval/results/2026-11-15T20-22-15-324Z/runs/truncated-axis-1_0269.jpg__1.json";
import blurryImage from "../../../../test-set/blurry-photo_0330_simulated.jpg";
import solarImage from "../../../../test-set/log-scale-1_owid-solar-pv-prices.png";
import nvidiaImage from "../../../../test-set/truncated-axis-1_0269.jpg";
import type { Sample } from "./Flow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

const reading = (run: { outcome: unknown }) => (run.outcome as { reading: ChartReading }).reading;

const samples: Sample[] = [
  { id: "ferry", name: "Ferry riders", note: "Dual axes · 2 questions", image: ferryImage, reading: ferryReading },
  { id: "solar", name: "Solar prices", note: "Log scale · 1 question", image: solarImage, reading: reading(solarRun) },
  { id: "blurry", name: "Renewables", note: "Blurry photo · 1 question", image: blurryImage, reading: reading(blurryRun) },
  { id: "nvidia", name: "Nvidia shares", note: "Truncated axis · no questions", image: nvidiaImage, reading: reading(nvidiaRun) },
];

export default function Page() {
  return <Harness samples={samples} />;
}
