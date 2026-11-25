// PROTOTYPE (2026-11-25): the reading of drawn sample 8 (remote-work.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// The axis: 0% at the baseline (y 340.5) to 70% at 102.5, 3.4px a point. Groups 96px apart,
// Tech centered at x 104; each group's 2019 bar at center − 32, its 2025 bar at center + 2, 30px
// wide, each value printed 5px above its bar.
import type { ChartReading } from "@/lib/reading/contract";
import { box } from "./box";

// Each bar with its printed value above it.
const tech2025 = box(106, 116, 30, 224.5);
const finance2025 = box(198, 194, 38, 150); // drawn at 38%, labeled 48%
const finance2019 = box(168, 286, 30, 54.5);
const retail = box(358, 296, 68, 46); // both Retail bars and their values
const allBars = box(66, 110, 460, 234);

export const remoteWorkReading: ChartReading = {
  path: "read",
  chart: {
    type: "bar",
    title: "Remote work by industry",
    axes: [
      {
        id: "x",
        side: "bottom",
        title: null,
        unit: null,
        scale: "categorical",
        shown: true,
        min: null,
        max: null,
        ticks: ["Tech", "Finance", "Education", "Retail", "Health care"],
      },
      {
        id: "y",
        side: "left",
        title: null,
        unit: "%",
        scale: "linear",
        shown: true,
        min: 0,
        max: 70,
        ticks: ["0%", "10%", "20%", "30%", "40%", "50%", "60%", "70%"],
      },
    ],
    series: [
      { id: "y2019", name: "2019", color: "blue", axis: "y" },
      { id: "y2025", name: "2025", color: "blue", axis: "y" },
    ],
    stacked: false,
    timeRange: "2019 and 2025",
    traps: [],
  },

  headline:
    "Remote work rose in every industry shown from 2019 to 2025, most in tech, to about 62%. Finance’s 2025 bar is labeled 48% but drawn at about 38%.",

  questions: [
    {
      id: "q-finance",
      prompt: "Finance’s 2025 bar is labeled 48%, but it’s drawn at about 38%. Which should the reading trust?",
      about: { trap: null, axis: "y", seriesId: "y2025" },
      spotlight: finance2025,
      choices: [
        { id: "label", label: "The printed label, 48%" },
        { id: "bar", label: "The bar as drawn, about 38%" },
      ],
      bestGuessChoiceId: "label",
      affectsClaimIds: ["c2"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Remote work rose in every industry shown from 2019 to 2025.",
      basis: "read",
      value: null,
      evidence: [{ kind: "range", region: allBars, label: "All five industries" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c2",
      text: "Finance went from 12% to 48%, four times the share.",
      basis: "calculated",
      value: { number: 4, unit: "times" },
      evidence: [
        { kind: "bar", region: finance2019, label: "Finance, 12% in 2019" },
        { kind: "bar", region: finance2025, label: "48% in 2025, as labeled" },
      ],
      dependsOnQuestionIds: ["q-finance"],
      status: "unconfirmed",
      assumption: "Trusts the printed label over the bar",
    },
    {
      id: "c3",
      text: "Tech had the highest share in 2025, about 62%, up from 18%.",
      basis: "read",
      value: { number: 62, unit: "%" },
      evidence: [{ kind: "bar", region: tech2025, label: "Tech 2025, 62%" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c4",
      text: "Retail stayed lowest, under 10% in both years.",
      basis: "read",
      value: null,
      evidence: [{ kind: "bar", region: retail, label: "Retail, 3% and 9%" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "Finance’s 2025 label doesn’t match its bar, so one of them is wrong.",
      kind: "data_caveat",
      trap: null,
      questionId: "q-finance",
    },
    {
      id: "l2",
      text: "It’s a survey with no sample size shown, so small differences may be noise.",
      kind: "data_caveat",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "The chart shows the shares changed, not why.",
      kind: "causation",
      trap: null,
      questionId: null,
    },
  ],
};
