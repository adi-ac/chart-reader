// PROTOTYPE (2026-11-26): the nine Real samples' stored readings on their recreated SVGs, in the
// grid's order (the ninth, OWID tobacco use, is hidden on tablets and phones). Plain data, so the
// test can load it without the images. Delete with src/app/proto.
import type { ChartReading } from "@/lib/reading/contract";
import type { MarkAvoid } from "@/lib/reading/screen";
import blsProductivityStored from "../../../../../samples/bls-productivity.reading.json";
import blsProductivityRegions from "./bls-productivity.regions.json";
import blsProductivityEdits from "./bls-productivity.edits.json";
import blsEarningsCpiStored from "../../../../../samples/bls-earnings-cpi.reading.json";
import blsEarningsCpiRegions from "./bls-earnings-cpi.regions.json";
import blsCpiCategoriesStored from "../../../../../samples/bls-cpi-categories.reading.json";
import blsCpiCategoriesRegions from "./bls-cpi-categories.regions.json";
import eiaElectricityLossesStored from "../../../../../samples/eia-electricity-losses.reading.json";
import eiaElectricityLossesRegions from "./eia-electricity-losses.regions.json";
import pewTaxFrustrationsStored from "../../../../../samples/pew-tax-frustrations.reading.json";
import pewTaxFrustrationsRegions from "./pew-tax-frustrations.regions.json";
import pewTaxFrustrationsEdits from "./pew-tax-frustrations.edits.json";
import pewNewsWatchdogStored from "../../../../../samples/pew-news-watchdog.reading.json";
import pewNewsWatchdogRegions from "./pew-news-watchdog.regions.json";
import owidChinaIncomeStored from "../../../../../samples/owid-china-income.reading.json";
import owidChinaIncomeRegions from "./owid-china-income.regions.json";
import owidPovertyLinesStored from "../../../../../samples/owid-poverty-lines.reading.json";
import owidPovertyLinesRegions from "./owid-poverty-lines.regions.json";
import owidTobaccoUseStored from "../../../../../samples/owid-tobacco-use.reading.json";
import owidTobaccoUseRegions from "./owid-tobacco-use.regions.json";
import { type Edits, recreate, textAvoid } from "./recreate";

// avoid: the chart's own printed text, so its marks keep off the header and, where they can, off
// other text (screen.ts, placeMarks; draw.py measures it).
export const RECREATED_READINGS: { id: string; reading: ChartReading; avoid: MarkAvoid }[] = [
  { id: "bls-productivity", reading: recreate(blsProductivityStored.reading as ChartReading, blsProductivityRegions, blsProductivityEdits as Edits), avoid: textAvoid(blsProductivityRegions) },
  { id: "bls-earnings-cpi", reading: recreate(blsEarningsCpiStored.reading as ChartReading, blsEarningsCpiRegions), avoid: textAvoid(blsEarningsCpiRegions) },
  { id: "bls-cpi-categories", reading: recreate(blsCpiCategoriesStored.reading as ChartReading, blsCpiCategoriesRegions), avoid: textAvoid(blsCpiCategoriesRegions) },
  { id: "eia-electricity-losses", reading: recreate(eiaElectricityLossesStored.reading as ChartReading, eiaElectricityLossesRegions), avoid: textAvoid(eiaElectricityLossesRegions) },
  { id: "pew-tax-frustrations", reading: recreate(pewTaxFrustrationsStored.reading as ChartReading, pewTaxFrustrationsRegions, pewTaxFrustrationsEdits as Edits), avoid: textAvoid(pewTaxFrustrationsRegions) },
  { id: "pew-news-watchdog", reading: recreate(pewNewsWatchdogStored.reading as ChartReading, pewNewsWatchdogRegions), avoid: textAvoid(pewNewsWatchdogRegions) },
  { id: "owid-china-income", reading: recreate(owidChinaIncomeStored.reading as ChartReading, owidChinaIncomeRegions), avoid: textAvoid(owidChinaIncomeRegions) },
  { id: "owid-poverty-lines", reading: recreate(owidPovertyLinesStored.reading as ChartReading, owidPovertyLinesRegions), avoid: textAvoid(owidPovertyLinesRegions) },
  { id: "owid-tobacco-use", reading: recreate(owidTobaccoUseStored.reading as ChartReading, owidTobaccoUseRegions), avoid: textAvoid(owidTobaccoUseRegions) },
];
