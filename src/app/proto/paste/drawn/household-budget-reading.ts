// PROTOTYPE (2026-11-25): the reading of drawn sample 4 (household-budget.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// The donut: centered at (280, 228), radii 60 and 104, slices clockwise from 12 o'clock as drawn
// (33, 15, 22, 12, 10, 8). Each slice region is its bounding box. Transport's label, "30%", sits
// at its lower left, ending at x 217.
import type { ChartReading } from "@/lib/reading/contract";
import { box } from "./box";

const housing = box(280, 124, 104, 154.1);
const food = box(287.5, 256.9, 83.6, 74.3);
const transport = box(181.1, 246.5, 111.9, 85.5);
const savings = box(176, 183.7, 49.7, 76.4);
const savingsLabel = box(98, 213, 66, 16); // "Savings 12%", ending at x 162
const health = box(229.9, 124, 50.1, 51.4);
// The Transport slice and its label, "Transport 30%".
const transportAndLabel = box(140, 244, 154, 100);

export const householdBudgetReading: ChartReading = {
  path: "read",
  chart: {
    type: "donut",
    title: "Household budget",
    axes: [],
    series: [{ id: "share", name: "Share of monthly spending", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: null,
    traps: [],
  },

  headline:
    "Housing takes the largest share of spending, about a third, and transport is second. Transport’s printed share, 30%, doesn’t match its slice, which is drawn at about 22%.",

  questions: [
    {
      id: "q-transport",
      prompt: "Transport is labeled 30%, but its slice is drawn at about 22%. Which should the reading trust?",
      about: { trap: null, axis: null, seriesId: "share" },
      spotlight: transportAndLabel,
      choices: [
        { id: "label", label: "The printed label, 30%" },
        { id: "slice", label: "The slice as drawn, about 22%" },
      ],
      bestGuessChoiceId: "label",
      affectsClaimIds: ["c3"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Housing is the largest share, about a third of spending (33%).",
      basis: "read",
      value: { number: 33, unit: "%" },
      evidence: [{ kind: "slice", region: housing, label: "Housing, 33%" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c2",
      text: "Housing and food together take nearly half (48%).",
      basis: "calculated",
      value: { number: 48, unit: "%" },
      evidence: [
        { kind: "slice", region: food, label: "Housing and food, 48%" },
        { kind: "slice", region: housing, label: "Housing, 33%" },
      ],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c3",
      text: "Transport is the second-largest share at 30%.",
      basis: "read",
      value: { number: 30, unit: "%" },
      evidence: [{ kind: "slice", region: transport, label: "Transport, labeled 30%" }],
      dependsOnQuestionIds: ["q-transport"],
      status: "unconfirmed",
      assumption: "Trusts the printed label over the slice",
    },
    {
      id: "c4",
      text: "Savings take 12%, more than health (8%).",
      basis: "read",
      value: { number: 12, unit: "%" },
      evidence: [
        { kind: "label", region: savingsLabel, label: "Savings, 12%" },
        { kind: "slice", region: savings, label: "Savings, 12%" },
        { kind: "slice", region: health, label: "Health, 8%" },
      ],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "The printed shares add to 108%, so at least one label is wrong. Transport’s is the one that doesn’t match its slice.",
      kind: "data_caveat",
      trap: null,
      questionId: "q-transport",
    },
    {
      id: "l2",
      text: "There’s no total, so the chart gives shares, not amounts of money.",
      kind: "data_caveat",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "The chart doesn’t say which month or year, or whose household.",
      kind: "missing_time_range",
      trap: null,
      questionId: null,
    },
  ],
};
