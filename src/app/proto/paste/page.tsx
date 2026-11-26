// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step, three directions
// (Flow.tsx) behind the picker (Harness.tsx). Not linked, and noindex. No model call: a choice is
// "read" by a stored reading. Delete src/app/proto with the prototype.
//
// The Samples grid (Adi, 2026-11-25): nine charts from the U.S. Bureau of Labor Statistics, the
// U.S. Energy Information Administration, Pew Research Center and Our World in Data, in Adi's
// order, below. All are in samples/, outside the test set, 2000 × 1430 PNGs, unmodified apart
// from resizing (samples/README.md has sources, licences and the resizing). 3 × 3 from 1024px; on
// tablets (2 × 4) and phones (1 × 8) the ninth, OWID tobacco use, is hidden. The Statista
// samples (seven test-set charts, the multi-chart image with its crop stand-in, heat records and
// food recalls) were replaced the same day.
//
// Each tile is read with its own stored reading, by file: one approved `npm run read` per chart
// on 2026-11-25, stored beside the image as *.reading.json (ok, reading, meta). Three were
// corrected by hand, each recorded in its "edits" field and in samples/README.md:
// pew-news-watchdog (the headline, c2 and c8), bls-productivity (the headline and c1) and
// owid-tobacco-use (the y-axis start).
//
// The drawn set (the default, 2026-11-25): nine charts with invented data, drawn in the ferry's
// style, each read by hand (drawn/SPEC.md, drawn/*-reading.ts), in the spec's order; the ninth,
// reservoir level, is hidden on tablets and phones. The picker's Real samples shows the real charts
// above, unchanged.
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
import adSpendSalesImage from "./drawn/ad-spend-sales.svg";
import { adSpendSalesReading } from "./drawn/ad-spend-sales-reading";
import commuteMinutesImage from "./drawn/commute-minutes.svg";
import { commuteMinutesReading } from "./drawn/commute-minutes-reading";
import deliveryTimesImage from "./drawn/delivery-times.svg";
import { deliveryTimesReading } from "./drawn/delivery-times-reading";
import electricitySourcesImage from "./drawn/electricity-sources.svg";
import { electricitySourcesReading } from "./drawn/electricity-sources-reading";
import householdBudgetImage from "./drawn/household-budget.svg";
import { householdBudgetReading } from "./drawn/household-budget-reading";
import notelyUsersImage from "./drawn/notely-users.svg";
import { notelyUsersReading } from "./drawn/notely-users-reading";
import remoteWorkImage from "./drawn/remote-work.svg";
import { remoteWorkReading } from "./drawn/remote-work-reading";
import reservoirLevelImage from "./drawn/reservoir-level.svg";
import { reservoirLevelReading } from "./drawn/reservoir-level-reading";
import temperatureIceCreamImage from "./drawn/temperature-ice-cream.svg";
import { temperatureIceCreamReading } from "./drawn/temperature-ice-cream-reading";
import productivityRecreated from "./recreated/bls-productivity.svg";
import earningsRecreated from "./recreated/bls-earnings-cpi.svg";
import cpiRecreated from "./recreated/bls-cpi-categories.svg";
import lossesRecreated from "./recreated/eia-electricity-losses.svg";
import taxRecreated from "./recreated/pew-tax-frustrations.svg";
import watchdogRecreated from "./recreated/pew-news-watchdog.svg";
import chinaRecreated from "./recreated/owid-china-income.svg";
import povertyRecreated from "./recreated/owid-poverty-lines.svg";
import tobaccoRecreated from "./recreated/owid-tobacco-use.svg";
import productivityDark from "./recreated/bls-productivity.dark.svg";
import earningsDark from "./recreated/bls-earnings-cpi.dark.svg";
import cpiDark from "./recreated/bls-cpi-categories.dark.svg";
import lossesDark from "./recreated/eia-electricity-losses.dark.svg";
import taxDark from "./recreated/pew-tax-frustrations.dark.svg";
import watchdogDark from "./recreated/pew-news-watchdog.dark.svg";
import chinaDark from "./recreated/owid-china-income.dark.svg";
import povertyDark from "./recreated/owid-poverty-lines.dark.svg";
import tobaccoDark from "./recreated/owid-tobacco-use.dark.svg";
import taxDarkRamp from "./recreated/pew-tax-frustrations.dark-ramp.svg";
import { RECREATED_READINGS } from "./recreated/readings";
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
  { id: "productivity", name: "Productivity", note: "bars and lines, edited", image: productivityImage, reading: stored(productivityRead), credit: BLS },
  { id: "earnings", name: "Earnings and CPI", note: "uneven labels", image: earningsImage, reading: stored(earningsRead), credit: BLS },
  { id: "cpi", name: "CPI categories", note: "bars", image: cpiCategoriesImage, reading: stored(cpiCategoriesRead), credit: BLS },
  { id: "losses", name: "Electricity losses", note: "dual axes", image: lossesImage, reading: stored(lossesRead), credit: EIA },
  { id: "tax", name: "Tax frustrations", note: "stacked bars", image: taxImage, reading: stored(taxRead), credit: PEW },
  { id: "watchdog", name: "News as watchdog", note: "lines, edited", image: watchdogImage, reading: stored(watchdogRead), credit: PEW },
  { id: "china", name: "China income", note: "bars", image: chinaImage, reading: stored(chinaRead), credit: OWID },
  { id: "poverty", name: "Poverty lines", note: "log x-axis", image: povertyImage, reading: stored(povertyRead), credit: OWID },
  // Last: hidden under 1024px.
  { id: "tobacco", name: "Tobacco use", note: "scatter, y edited", image: tobaccoImage, reading: stored(tobaccoRead), credit: OWID },
];

// The drawn set, in SPEC.md's order. Their accessible names say the data is invented.
const SAMPLE_DATA = "Sample data, invented";
const drawn: Sample[] = [
  { id: "notely-users", name: "Notely users", note: "log scale", image: notelyUsersImage, reading: notelyUsersReading, credit: SAMPLE_DATA },
  { id: "commute-minutes", name: "Commute", note: "bar past the top", image: commuteMinutesImage, reading: commuteMinutesReading, credit: SAMPLE_DATA },
  { id: "electricity-sources", name: "Electricity", note: "stacked areas", image: electricitySourcesImage, reading: electricitySourcesReading, credit: SAMPLE_DATA },
  { id: "household-budget", name: "Household budget", note: "label vs slice", image: householdBudgetImage, reading: householdBudgetReading, credit: SAMPLE_DATA },
  { id: "delivery-times", name: "Delivery times", note: "60+ bin", image: deliveryTimesImage, reading: deliveryTimesReading, credit: SAMPLE_DATA },
  { id: "ad-spend-sales", name: "Ad spend", note: "point past the axis", image: adSpendSalesImage, reading: adSpendSalesReading, credit: SAMPLE_DATA },
  { id: "temperature-ice-cream", name: "Ice cream", note: "dual axes, 2q", image: temperatureIceCreamImage, reading: temperatureIceCreamReading, credit: SAMPLE_DATA },
  { id: "remote-work", name: "Remote work", note: "label vs bar", image: remoteWorkImage, reading: remoteWorkReading, credit: SAMPLE_DATA },
  // Last: hidden under 1024px.
  { id: "reservoir-level", name: "Reservoir", note: "axis start, gap", image: reservoirLevelImage, reading: reservoirLevelReading, credit: SAMPLE_DATA },
];

// Recreated (2026-11-26): the same nine, in the same order, redrawn as 560 × 400 SVGs in one frame
// from each chart's own data (recreated/README.md), each with its stored reading's text and its
// regions measured again on the redrawn chart (recreated/readings.ts). Each tile is named for the
// real chart it redraws, with its source's credit. Each has a dark version (2026-11-26), shown in
// dark mode in the grid and on the questions and reading screens (recreated/README.md).
const recreatedFiles = {
  productivity: { image: productivityRecreated, imageDark: productivityDark, file: "bls-productivity" },
  earnings: { image: earningsRecreated, imageDark: earningsDark, file: "bls-earnings-cpi" },
  cpi: { image: cpiRecreated, imageDark: cpiDark, file: "bls-cpi-categories" },
  losses: { image: lossesRecreated, imageDark: lossesDark, file: "eia-electricity-losses" },
  tax: { image: taxRecreated, imageDark: taxDark, file: "pew-tax-frustrations" },
  watchdog: { image: watchdogRecreated, imageDark: watchdogDark, file: "pew-news-watchdog" },
  china: { image: chinaRecreated, imageDark: chinaDark, file: "owid-china-income" },
  poverty: { image: povertyRecreated, imageDark: povertyDark, file: "owid-poverty-lines" },
  tobacco: { image: tobaccoRecreated, imageDark: tobaccoDark, file: "owid-tobacco-use" },
};
const recreated: Sample[] = grid.map((s) => {
  const { image, imageDark, file } = recreatedFiles[s.id as keyof typeof recreatedFiles];
  const read = RECREATED_READINGS.find((r) => r.id === file);
  if (!read) throw new Error(`No recreated reading for ${file}`);
  // Pew tax also has the panel's other dark version, its segments yellow to gray.
  const imageDarkRamp = s.id === "tax" ? taxDarkRamp : undefined;
  return { ...s, id: `recreated-${s.id}`, note: `${s.note}, redrawn`, image, imageDark, imageDarkRamp, reading: read.reading };
});

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness ferry={ferry} sets={{ drawn, real: grid, recreated }} />;
}
