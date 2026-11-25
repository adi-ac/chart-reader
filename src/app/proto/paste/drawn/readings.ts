// PROTOTYPE (2026-11-25): the nine drawn samples' readings, in SPEC.md's order (the grid's; the
// ninth is the tile hidden on tablet and phone). Plain data, so the test can load it without the
// images. Delete with src/app/proto.
import type { ChartReading } from "@/lib/reading/contract";
import { adSpendSalesReading } from "./ad-spend-sales-reading";
import { commuteMinutesReading } from "./commute-minutes-reading";
import { deliveryTimesReading } from "./delivery-times-reading";
import { electricitySourcesReading } from "./electricity-sources-reading";
import { householdBudgetReading } from "./household-budget-reading";
import { notelyUsersReading } from "./notely-users-reading";
import { remoteWorkReading } from "./remote-work-reading";
import { reservoirLevelReading } from "./reservoir-level-reading";
import { temperatureIceCreamReading } from "./temperature-ice-cream-reading";

export const DRAWN_READINGS: { id: string; reading: ChartReading }[] = [
  { id: "notely-users", reading: notelyUsersReading },
  { id: "commute-minutes", reading: commuteMinutesReading },
  { id: "electricity-sources", reading: electricitySourcesReading },
  { id: "household-budget", reading: householdBudgetReading },
  { id: "delivery-times", reading: deliveryTimesReading },
  { id: "ad-spend-sales", reading: adSpendSalesReading },
  { id: "temperature-ice-cream", reading: temperatureIceCreamReading },
  { id: "remote-work", reading: remoteWorkReading },
  { id: "reservoir-level", reading: reservoirLevelReading },
];
