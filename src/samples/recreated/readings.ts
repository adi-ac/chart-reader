// The nine Real samples' stored readings on their recreated SVGs, in the
// grid's order (the ninth, OWID tobacco use, is hidden on tablets and phones). Plain data, so the
// test can load it without the images.
import type { ChartReading } from "@/lib/reading/contract";
import type { MarkAvoid } from "@/lib/reading/screen";
import blsProductivityStored from "../../../samples/bls-productivity.reading.json";
import blsProductivityRegions from "./bls-productivity.regions.json";
import blsProductivityEdits from "./bls-productivity.edits.json";
import blsEarningsCpiStored from "../../../samples/bls-earnings-cpi.reading.json";
import blsEarningsCpiRegions from "./bls-earnings-cpi.regions.json";
import blsEarningsCpiEdits from "./bls-earnings-cpi.edits.json";
import blsCpiCategoriesStored from "../../../samples/bls-cpi-categories.reading.json";
import blsCpiCategoriesRegions from "./bls-cpi-categories.regions.json";
import blsCpiCategoriesEdits from "./bls-cpi-categories.edits.json";
import eiaElectricityLossesStored from "../../../samples/eia-electricity-losses.reading.json";
import eiaElectricityLossesRegions from "./eia-electricity-losses.regions.json";
import pewTaxFrustrationsStored from "../../../samples/pew-tax-frustrations.reading.json";
import pewTaxFrustrationsRegions from "./pew-tax-frustrations.regions.json";
import pewTaxFrustrationsEdits from "./pew-tax-frustrations.edits.json";
import pewNewsWatchdogStored from "../../../samples/pew-news-watchdog.reading.json";
import pewNewsWatchdogRegions from "./pew-news-watchdog.regions.json";
import pewNewsWatchdogEdits from "./pew-news-watchdog.edits.json";
import owidChinaIncomeStored from "../../../samples/owid-china-income.reading.json";
import owidChinaIncomeRegions from "./owid-china-income.regions.json";
import owidChinaIncomeEdits from "./owid-china-income.edits.json";
import owidPovertyLinesStored from "../../../samples/owid-poverty-lines.reading.json";
import owidPovertyLinesRegions from "./owid-poverty-lines.regions.json";
import owidPovertyLinesEdits from "./owid-poverty-lines.edits.json";
import owidTobaccoUseStored from "../../../samples/owid-tobacco-use.reading.json";
import owidTobaccoUseRegions from "./owid-tobacco-use.regions.json";
import owidTobaccoUseEdits from "./owid-tobacco-use.edits.json";
import { type Edits, type Regions, recreate, textAvoid } from "./recreate";

// avoid: the chart's own printed text, so its marks keep off the header and, where they can, off
// other text (screen.ts, placeMarks; draw.py measures it). reworked: the same reading with Adi's
// reworked headline and subheading (2026-11-30, the "headline" edits in <name>.edits.json), shown
// only by the workbench's "Headlines: Reworked" until Adi approves it for "/". EIA has none: its
// headline is the standard the others were rewritten to.
const SOURCES: { id: string; stored: ChartReading; regions: Regions; edits?: Edits }[] = [
  { id: "bls-productivity", stored: blsProductivityStored.reading as ChartReading, regions: blsProductivityRegions, edits: blsProductivityEdits as Edits },
  { id: "bls-earnings-cpi", stored: blsEarningsCpiStored.reading as ChartReading, regions: blsEarningsCpiRegions, edits: blsEarningsCpiEdits as Edits },
  { id: "bls-cpi-categories", stored: blsCpiCategoriesStored.reading as ChartReading, regions: blsCpiCategoriesRegions, edits: blsCpiCategoriesEdits as Edits },
  { id: "eia-electricity-losses", stored: eiaElectricityLossesStored.reading as ChartReading, regions: eiaElectricityLossesRegions },
  { id: "pew-tax-frustrations", stored: pewTaxFrustrationsStored.reading as ChartReading, regions: pewTaxFrustrationsRegions, edits: pewTaxFrustrationsEdits as Edits },
  { id: "pew-news-watchdog", stored: pewNewsWatchdogStored.reading as ChartReading, regions: pewNewsWatchdogRegions, edits: pewNewsWatchdogEdits as Edits },
  { id: "owid-china-income", stored: owidChinaIncomeStored.reading as ChartReading, regions: owidChinaIncomeRegions, edits: owidChinaIncomeEdits as Edits },
  { id: "owid-poverty-lines", stored: owidPovertyLinesStored.reading as ChartReading, regions: owidPovertyLinesRegions, edits: owidPovertyLinesEdits as Edits },
  { id: "owid-tobacco-use", stored: owidTobaccoUseStored.reading as ChartReading, regions: owidTobaccoUseRegions, edits: owidTobaccoUseEdits as Edits },
];

export const RECREATED_READINGS: { id: string; reading: ChartReading; reworked: ChartReading; avoid: MarkAvoid }[] = SOURCES.map(
  ({ id, stored, regions, edits }) => ({
    id,
    reading: recreate(stored, regions, edits),
    reworked: recreate(stored, regions, edits, { headlines: true }),
    avoid: textAvoid(regions),
  }),
);
