// /proto/paste: Adi's workbench (since 2026-11-28; the prototype from 2026-11-23). The app's own
// paste screen (src/components/app/PasteFlow.tsx, what "/" shows) inside a harness (Harness.tsx):
// a picker of sample sets (Samples, Real samples, Recreated, Failures) and a panel (the read's
// length, a state to hold the screen in, a touch preview, samples to paste). Not linked, and
// noindex. Samples read their stored readings; a pasted chart is read for real when the server
// can, else as the stored reading the same size, or the ferry.
//
// The Samples grid (Adi, 2026-11-25): nine charts from the U.S. Bureau of Labor Statistics, the
// U.S. Energy Information Administration, Pew Research Center and Our World in Data, in Adi's
// order, below. All are in samples/, outside the test set, 2000 × 1430 PNGs, unmodified apart
// from resizing (samples/README.md has sources, licences and the resizing). 3 × 3 from 1024px; on
// tablets (2 × 4) the ninth, OWID tobacco use, is hidden; phones show all nine in one column (2026-11-26). The Statista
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
// reservoir level, is hidden on tablets. The picker's Real samples shows the real charts
// above, unchanged.
//
// Outside the grid, the ferry (sample-chart.svg, written by hand, 2 questions) is what any other
// image is read as, and what the panel's "Reading" hold shows.
import type { Metadata } from "next";
import ferryImage from "@/app/test-screen/sample-chart.svg";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ReadTokens } from "@/lib/read/timing";
import type { ChartReading, Reading } from "@/lib/reading/contract";
import multiChartImage from "../../../../test-set/multi-chart_0283.jpg";
import polarAreaImage from "../../../../test-set/holdout/holdout-rose_34852.jpg";
import blurryPhotoImage from "./failures/blurry-photo.jpg";
import blurryPhotoRead from "./failures/blurry-photo.reading.json";
import legendMissingImage from "./failures/legend-missing.svg";
import legendMissingRead from "./failures/legend-missing.reading.json";
import multiChartRead from "./failures/multi-chart.reading.json";
import notAChartImage from "./failures/not-a-chart.png";
import notAChartRead from "./failures/not-a-chart.reading.json";
import polarAreaRead from "./failures/polar-area.reading.json";
import unreadablePhotoImage from "./failures/unreadable-photo.jpg";
import unreadablePhotoRead from "./failures/unreadable-photo.reading.json";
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
import { CREDITS, RECREATED_SAMPLES } from "@/samples";
import type { Sample } from "@/components/app/PasteFlow";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Paste",
  robots: { index: false, follow: false },
};

// `npm run read` prints the read's outcome: { ok, reading, meta }, plus "edits" where corrected.
const stored = (read: { reading: unknown }) => read.reading as ChartReading;
// Each stored read's output tokens per call, so the panel's Wait can play it at a real read's pace
// (src/lib/read/timing.ts). A read with no stored usage takes the eval's medians.
type Meta = { meta?: { calls?: { structure?: { outputTokens: number } | null; details?: { outputTokens: number } | null } } };
const tokens = (read: unknown): ReadTokens | undefined => {
  const calls = (read as Meta).meta?.calls;
  return calls?.structure ? { call1: calls.structure.outputTokens, call2: calls.details?.outputTokens ?? null } : undefined;
};

// Each chart's source and licence, for its accessible name (samples/README.md).
const { OWID, PEW, EIA, BLS } = CREDITS;

const grid: Sample[] = [
  { id: "productivity", name: "Productivity", note: "bars and lines, edited", image: productivityImage, reading: stored(productivityRead), tokens: tokens(productivityRead), credit: BLS },
  { id: "earnings", name: "Earnings and CPI", note: "uneven labels", image: earningsImage, reading: stored(earningsRead), tokens: tokens(earningsRead), credit: BLS },
  { id: "cpi", name: "CPI categories", note: "bars", image: cpiCategoriesImage, reading: stored(cpiCategoriesRead), tokens: tokens(cpiCategoriesRead), credit: BLS },
  { id: "losses", name: "Electricity losses", note: "dual axes", image: lossesImage, reading: stored(lossesRead), tokens: tokens(lossesRead), credit: EIA },
  { id: "tax", name: "Tax frustrations", note: "stacked bars", image: taxImage, reading: stored(taxRead), tokens: tokens(taxRead), credit: PEW },
  { id: "watchdog", name: "News as watchdog", note: "lines, edited", image: watchdogImage, reading: stored(watchdogRead), tokens: tokens(watchdogRead), credit: PEW },
  { id: "china", name: "China income", note: "bars", image: chinaImage, reading: stored(chinaRead), tokens: tokens(chinaRead), credit: OWID },
  { id: "poverty", name: "Poverty lines", note: "log x-axis", image: povertyImage, reading: stored(povertyRead), tokens: tokens(povertyRead), credit: OWID },
  // Last: hidden on tablets (640 to 1023px).
  { id: "tobacco", name: "Tobacco use", note: "scatter, y edited", image: tobaccoImage, reading: stored(tobaccoRead), tokens: tokens(tobaccoRead), credit: OWID },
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
  // Last: hidden on tablets (640 to 1023px).
  { id: "reservoir-level", name: "Reservoir", note: "axis start, gap", image: reservoirLevelImage, reading: reservoirLevelReading, credit: SAMPLE_DATA },
];

// Recreated (2026-11-26): the same nine redrawn in one frame, the app's samples (src/samples).
// Each takes the tokens of the stored read its reading came from (the real set's, by id).
const recreated = RECREATED_SAMPLES.map((s) => ({ ...s, tokens: grid.find((g) => `recreated-${g.id}` === s.id)?.tokens }));

// Failures (2026-11-27, failures/README.md): one chart for each failure path, each of which comes
// back to the drop box as its rejection (failure.ts). The two "can't read reliably" charts are stand-ins drawn here, with their
// stored readings' text (the edited test charts they were read from may not be published); "can't
// read it at all" and "not a chart" (an illustration of our own) are hand-written; the crop and not-supported answers are stored runs on the real
// test charts, Statista's, shown unmodified with credit (CC BY-ND).
const failed = (read: { reading: unknown }) => read.reading as Reading;
const STAND_IN = "A stand-in chart drawn for ChartReader";
const failures: Sample[] = [
  { id: "fail-legend", name: "Legend missing", note: "can’t read reliably", image: legendMissingImage, reading: failed(legendMissingRead), tokens: tokens(legendMissingRead), credit: STAND_IN },
  { id: "fail-blurry", name: "Blurry photo", note: "can’t read reliably", image: blurryPhotoImage, reading: failed(blurryPhotoRead), tokens: tokens(blurryPhotoRead), credit: STAND_IN },
  { id: "fail-unreadable", name: "Can’t read at all", note: "hand-written", image: unreadablePhotoImage, reading: failed(unreadablePhotoRead), tokens: tokens(unreadablePhotoRead), credit: STAND_IN },
  { id: "fail-multi", name: "Four charts", note: "crop to one", image: multiChartImage, reading: failed(multiChartRead), tokens: tokens(multiChartRead), credit: "Statista, CC BY-ND" },
  { id: "fail-polar", name: "Polar area", note: "not supported", image: polarAreaImage, reading: failed(polarAreaRead), tokens: tokens(polarAreaRead), credit: "Statista and YouGov, CC BY-ND" },
  { id: "fail-daily", name: "Daily limit", note: "5 reads used", image: productivityImage, reading: stored(productivityRead), refusal: "daily_limit", credit: BLS },
  { id: "fail-not-chart", name: "Not a chart", note: "not supported", image: notAChartImage, reading: failed(notAChartRead), tokens: tokens(notAChartRead), credit: "An illustration drawn for ChartReader" },
];

const ferry: Sample = { id: "ferry", name: "Ferry riders", note: "drawn, 2q", image: ferryImage, reading: ferryReading };

export default function Page() {
  return <Harness ferry={ferry} sets={{ drawn, real: grid, recreated, failures }} />;
}
