// PROTOTYPE (2026-11-26): the nine Real samples' stored readings on their recreated SVGs, in the
// grid's order (the ninth, OWID tobacco use, is hidden on tablets and phones). Plain data, so the
// test can load it without the images. Delete with src/app/proto.
import type { ChartReading } from "@/lib/reading/contract";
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
import pewNewsWatchdogStored from "../../../../../samples/pew-news-watchdog.reading.json";
import pewNewsWatchdogRegions from "./pew-news-watchdog.regions.json";
import owidChinaIncomeStored from "../../../../../samples/owid-china-income.reading.json";
import owidChinaIncomeRegions from "./owid-china-income.regions.json";
import owidPovertyLinesStored from "../../../../../samples/owid-poverty-lines.reading.json";
import owidPovertyLinesRegions from "./owid-poverty-lines.regions.json";
import owidTobaccoUseStored from "../../../../../samples/owid-tobacco-use.reading.json";
import owidTobaccoUseRegions from "./owid-tobacco-use.regions.json";
import { type Edits, recreate } from "./recreate";

export const RECREATED_READINGS: { id: string; reading: ChartReading }[] = [
  { id: "bls-productivity", reading: recreate(blsProductivityStored.reading as ChartReading, blsProductivityRegions, blsProductivityEdits as Edits) },
  { id: "bls-earnings-cpi", reading: recreate(blsEarningsCpiStored.reading as ChartReading, blsEarningsCpiRegions) },
  { id: "bls-cpi-categories", reading: recreate(blsCpiCategoriesStored.reading as ChartReading, blsCpiCategoriesRegions) },
  { id: "eia-electricity-losses", reading: recreate(eiaElectricityLossesStored.reading as ChartReading, eiaElectricityLossesRegions) },
  { id: "pew-tax-frustrations", reading: recreate(pewTaxFrustrationsStored.reading as ChartReading, pewTaxFrustrationsRegions) },
  { id: "pew-news-watchdog", reading: recreate(pewNewsWatchdogStored.reading as ChartReading, pewNewsWatchdogRegions) },
  { id: "owid-china-income", reading: recreate(owidChinaIncomeStored.reading as ChartReading, owidChinaIncomeRegions) },
  { id: "owid-poverty-lines", reading: recreate(owidPovertyLinesStored.reading as ChartReading, owidPovertyLinesRegions) },
  { id: "owid-tobacco-use", reading: recreate(owidTobaccoUseStored.reading as ChartReading, owidTobaccoUseRegions) },
];
