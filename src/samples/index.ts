// The app's samples (Adi, 2026-11-26: Recreated is the set going ahead): nine real charts from the
// U.S. Bureau of Labor Statistics, the U.S. Energy Information Administration, Pew Research Center
// and Our World in Data, redrawn as 560 × 400 SVGs in one frame from each chart's own data
// (recreated/README.md), in Adi's order. Each has a dark version, its stored reading's text and its
// regions measured again on the redrawn chart (recreated/readings.ts), and the chart's own text,
// which its marks keep off. Each tile is named for the real chart it redraws, with its source's
// credit (samples/README.md has sources and licences). On tablets (640 to 1023px) the ninth is
// hidden for a clean 2 × 4.
//
// The app at "/" shows these; /proto/paste, Adi's workbench, shows them as "Recreated" beside its
// other sets.
import type { Sample } from "@/components/app/PasteFlow";
import productivity from "./recreated/bls-productivity.svg";
import productivityDark from "./recreated/bls-productivity.dark.svg";
import earnings from "./recreated/bls-earnings-cpi.svg";
import earningsDark from "./recreated/bls-earnings-cpi.dark.svg";
import cpi from "./recreated/bls-cpi-categories.svg";
import cpiDark from "./recreated/bls-cpi-categories.dark.svg";
import losses from "./recreated/eia-electricity-losses.svg";
import lossesDark from "./recreated/eia-electricity-losses.dark.svg";
import tax from "./recreated/pew-tax-frustrations.svg";
import taxDark from "./recreated/pew-tax-frustrations.dark.svg";
import watchdog from "./recreated/pew-news-watchdog.svg";
import watchdogDark from "./recreated/pew-news-watchdog.dark.svg";
import china from "./recreated/owid-china-income.svg";
import chinaDark from "./recreated/owid-china-income.dark.svg";
import poverty from "./recreated/owid-poverty-lines.svg";
import povertyDark from "./recreated/owid-poverty-lines.dark.svg";
import tobacco from "./recreated/owid-tobacco-use.svg";
import tobaccoDark from "./recreated/owid-tobacco-use.dark.svg";
import { RECREATED_READINGS } from "./recreated/readings";

// Each chart's source and licence, for its accessible name (samples/README.md).
export const CREDITS = {
  OWID: "Our World in Data, CC BY",
  PEW: "Pew Research Center",
  EIA: "U.S. Energy Information Administration, public domain",
  BLS: "U.S. Bureau of Labor Statistics, public domain",
} as const;

// id, name and the workbench panel's note; the file the chart and its reading are under.
const NINE = [
  { id: "productivity", name: "Productivity", note: "bars and lines, edited", file: "bls-productivity", image: productivity, imageDark: productivityDark, credit: CREDITS.BLS },
  { id: "earnings", name: "Earnings and CPI", note: "uneven labels", file: "bls-earnings-cpi", image: earnings, imageDark: earningsDark, credit: CREDITS.BLS },
  { id: "cpi", name: "CPI categories", note: "bars", file: "bls-cpi-categories", image: cpi, imageDark: cpiDark, credit: CREDITS.BLS },
  { id: "losses", name: "Electricity losses", note: "dual axes", file: "eia-electricity-losses", image: losses, imageDark: lossesDark, credit: CREDITS.EIA },
  { id: "tax", name: "Tax frustrations", note: "stacked bars", file: "pew-tax-frustrations", image: tax, imageDark: taxDark, credit: CREDITS.PEW },
  { id: "watchdog", name: "News as watchdog", note: "lines, edited", file: "pew-news-watchdog", image: watchdog, imageDark: watchdogDark, credit: CREDITS.PEW },
  { id: "china", name: "China income", note: "bars", file: "owid-china-income", image: china, imageDark: chinaDark, credit: CREDITS.OWID },
  { id: "poverty", name: "Poverty lines", note: "log x-axis", file: "owid-poverty-lines", image: poverty, imageDark: povertyDark, credit: CREDITS.OWID },
  // Last: hidden on tablets (640 to 1023px).
  { id: "tobacco", name: "Tobacco use", note: "scatter, y edited", file: "owid-tobacco-use", image: tobacco, imageDark: tobaccoDark, credit: CREDITS.OWID },
];

export const RECREATED_SAMPLES: Sample[] = NINE.map(({ id, name, note, file, image, imageDark, credit }) => {
  const read = RECREATED_READINGS.find((r) => r.id === file);
  if (!read) throw new Error(`No recreated reading for ${file}`);
  // avoid: the chart's own text, which its marks keep off (screen.ts, placeMarks).
  return { id: `recreated-${id}`, name, note: `${note}, redrawn`, image, imageDark, reading: read.reading, reworked: read.reworked, avoid: read.avoid, credit };
});
