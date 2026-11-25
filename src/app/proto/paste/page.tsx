// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a choice is
// "read" by a stored reading. Delete src/app/proto with the prototype.
//
// The Samples grid (Adi, 2026-11-25): nine charts from Our World in Data, Pew Research Center, the
// U.S. Energy Information Administration and the U.S. Bureau of Labor Statistics, in Adi's order,
// below. All are in samples/, outside the test set, 2000 × 1430 PNGs, unmodified apart from
// resizing (samples/README.md has sources, licences and the resizing). 3 × 3 from 1024px; on
// tablets (2 × 4) and phones (1 × 8) the ninth, BLS CPI categories, is hidden. The Statista
// samples (seven test-set charts, the multi-chart image with its crop stand-in, heat records and
// food recalls) were replaced the same day.
//
// Each tile is read with its own stored reading, by file: one approved `npm run read` per chart
// on 2026-11-25, stored beside the image as *.reading.json (ok, reading, meta). Three were
// corrected by hand, each recorded in its "edits" field and in samples/README.md:
// pew-news-watchdog (the headline, c2 and c8), bls-productivity (the headline and c1) and
// owid-tobacco-use (the y-axis start).
//
// Outside the grid, the ferry (sample-chart.svg, written by hand, 2 questions) is what any other
// image is read as, and what the panel's "Reading" hold shows.
import type { Metadata } from "next";
import ferryImage from "@/app/components/sample-chart.svg";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ChartReading } from "@/lib/reading/contract";
import cpiCategoriesRead from "../../../../samples/bls-cpi-categories.reading.json";
import cpiCategoriesImage from "../../../../samples/bls-cpi-categories.png";
import earningsRead from "../../../../samples/bls-earnings-cpi.reading.json";
import earningsImage from "../../../../samples/bls-earnings-cpi.png";
import productivityRead from "../../../../samples/bls-productivity.reading.json";
import productivityImage from "../../../../samples/bls-productivity.png";
import lossesRead from "../../../../samples/eia-electricity-losses.reading.json";
import lossesImage from "../../../../samples/eia-electricity-losses.png";
import chinaRead from "../../../../samples/owid-china-income.reading.json";
import chinaImage from "../../../../samples/owid-china-income.png";
import povertyRead from "../../../../samples/owid-poverty-lines.reading.json";
import povertyImage from "../../../../samples/owid-poverty-lines.png";
import tobaccoRead from "../../../../samples/owid-tobacco-use.reading.json";
import tobaccoImage from "../../../../samples/owid-tobacco-use.png";
import watchdogRead from "../../../../samples/pew-news-watchdog.reading.json";
import watchdogImage from "../../../../samples/pew-news-watchdog.png";
import taxRead from "../../../../samples/pew-tax-frustrations.reading.json";
import taxImage from "../../../../samples/pew-tax-frustrations.png";
import type { Sample } from "./Flow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

// `npm run read` prints the read's outcome: { ok, reading, meta }, plus "edits" where corrected.
const stored = (read: { reading: unknown }) => read.reading as ChartReading;

// Each chart's source and licence, for its accessible name (samples/README.md).
const OWID = "Our World in Data, CC BY";
const PEW = "Pew Research Center";
const EIA = "U.S. Energy Information Administration, public domain";
const BLS = "U.S. Bureau of Labor Statistics, public domain";

const grid: Sample[] = [
  { id: "poverty", name: "Poverty lines", note: "log x-axis", image: povertyImage, reading: stored(povertyRead), credit: OWID },
  { id: "tobacco", name: "Tobacco use", note: "scatter, y edited", image: tobaccoImage, reading: stored(tobaccoRead), credit: OWID },
  { id: "china", name: "China income", note: "bars", image: chinaImage, reading: stored(chinaRead), credit: OWID },
  { id: "tax", name: "Tax frustrations", note: "stacked bars", image: taxImage, reading: stored(taxRead), credit: PEW },
  { id: "losses", name: "Electricity losses", note: "dual axes", image: lossesImage, reading: stored(lossesRead), credit: EIA },
  { id: "watchdog", name: "News as watchdog", note: "lines, edited", image: watchdogImage, reading: stored(watchdogRead), credit: PEW },
  { id: "earnings", name: "Earnings and CPI", note: "uneven labels", image: earningsImage, reading: stored(earningsRead), credit: BLS },
  { id: "productivity", name: "Productivity", note: "bars and lines, edited", image: productivityImage, reading: stored(productivityRead), credit: BLS },
  // Last: hidden under 1024px.
  { id: "cpi", name: "CPI categories", note: "bars", image: cpiCategoriesImage, reading: stored(cpiCategoriesRead), credit: BLS },
];

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness samples={[ferry, ...grid]} grid={grid} />;
}
