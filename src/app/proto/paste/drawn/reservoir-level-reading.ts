// PROTOTYPE (2026-11-25): the reading of drawn sample 9 (reservoir-level.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// The axis: the unlabeled bottom gridline, 60, at y 340.5, to 100 at 100.5, 6px a point. Months
// 19.5px apart, January 2024 at x 72; no line for July and August 2025.
import type { ChartReading } from "@/lib/reading/contract";
import { dot, box } from "./box";

const sep2024 = dot(227.8, 316.5); // 64
const apr2025 = dot(364.2, 124.5); // 96
const dec2025 = dot(520, 214.5); // 81
const jan2024 = dot(72, 172.5); // 88
// The unlabeled bottom gridline's left end and the "70" label above it.
const axisBottom = box(24, 272, 110, 78);

export const reservoirLevelReading: ChartReading = {
  path: "read",
  chart: {
    type: "area",
    title: "Reservoir level",
    axes: [
      {
        id: "x",
        side: "bottom",
        title: null,
        unit: null,
        scale: "time",
        shown: true,
        min: null,
        max: null,
        ticks: ["Jan 2024", "Apr", "Jul", "Oct", "Jan 2025", "Apr", "Jul", "Oct"],
      },
      {
        id: "y",
        side: "left",
        title: "% of capacity",
        unit: "% of capacity",
        scale: "linear",
        shown: true,
        min: 60,
        max: 100,
        ticks: ["70", "80", "90", "100"],
      },
    ],
    series: [{ id: "level", name: "Reservoir level", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: "2024 to 2025",
    traps: [
      {
        type: "truncated_axis",
        axis: "y",
        status: "asked",
        questionId: "q-axis-start",
        truncation: "nonzero_start",
        axisStart: 60,
        detail: "The lowest label is 70, and the fill ends at an unlabeled gridline 10 points below it: 60 by the steps, not 0.",
        evidence: [axisBottom],
      },
    ],
  },

  headline:
    "The reservoir fell to about 64% of capacity in September 2024, refilled to about 96% by April 2025, and ended 2025 at about 81%. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-axis-start",
      prompt: "The bottom of the axis isn’t labeled. Does it start at 60, following the 10-point steps, or at 0?",
      about: { trap: "truncated_axis", axis: "y", seriesId: "level" },
      spotlight: axisBottom,
      choices: [
        { id: "sixty", label: "At 60, following the 10-point steps" },
        { id: "zero", label: "At 0" },
      ],
      bestGuessChoiceId: "sixty",
      affectsClaimIds: ["c1"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "The reservoir fell to its lowest, about 64% of capacity, in September 2024.",
      basis: "read",
      value: { number: 64, unit: "%" },
      evidence: [{ kind: "point", region: sep2024, label: "September 2024, about 64%" }],
      dependsOnQuestionIds: ["q-axis-start"],
      status: "unconfirmed",
      assumption: "Assumes the axis starts at 60",
    },
    {
      id: "c2",
      text: "It refilled to about 96% by April 2025.",
      basis: "read",
      value: { number: 96, unit: "%" },
      evidence: [{ kind: "point", region: apr2025, label: "April 2025, about 96%" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c3",
      text: "It ended 2025 at about 81%, about 7 points below where it started in January 2024 (88%).",
      basis: "calculated",
      value: { number: 7, unit: "points" },
      evidence: [
        { kind: "point", region: dec2025, label: "December 2025, about 81%" },
        { kind: "point", region: jan2024, label: "January 2024, about 88%" },
      ],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "The fill starts at 60, not 0, so the dip looks far deeper than it was. 88% to 64% is a quarter of the water, not most of it.",
      kind: "trap",
      trap: "truncated_axis",
      questionId: "q-axis-start",
    },
    {
      id: "l2",
      text: "There are no readings for July and August 2025.",
      kind: "data_caveat",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "Values are estimated against gridlines 10 points apart, to within about 1 point.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
