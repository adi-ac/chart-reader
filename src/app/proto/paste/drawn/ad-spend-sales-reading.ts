// PROTOTYPE (2026-11-25): the reading of drawn sample 6 (ad-spend-sales.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// Spend: $0K at x 72 to $50K at 472, 8px per $1K, with an unlabeled strip to 548. Sales: $0K at
// the baseline (y 340.5) to $400K at 100.5, 0.6px per $1K.
import type { ChartReading } from "@/lib/reading/contract";
import { box, dot } from "./box";

const allStores = box(96, 104, 448, 200); // every dot, from 4px outside the outer ones
const store10 = dot(152, 274.5); // $10K spend, $110K sales
const store44 = dot(424, 153.3); // $44K spend, $312K sales
const topSeller = dot(408, 112.5); // $42K spend, $380K sales
// The store past the last label, at about $58K, and the "$50K" label.
const pastFifty = box(454, 130, 92, 234);

export const adSpendSalesReading: ChartReading = {
  path: "read",
  chart: {
    type: "scatter",
    title: "Ad spend and sales",
    axes: [
      {
        id: "x",
        side: "bottom",
        title: "Ad spend",
        unit: "thousand dollars a month",
        scale: "linear",
        shown: true,
        min: 0,
        max: 50,
        ticks: ["$0K", "$10K", "$20K", "$30K", "$40K", "$50K"],
      },
      {
        id: "y",
        side: "left",
        title: "Sales",
        unit: "thousand dollars a month",
        scale: "linear",
        shown: true,
        min: 0,
        max: 400,
        ticks: ["$0K", "$100K", "$200K", "$300K", "$400K"],
      },
    ],
    series: [{ id: "stores", name: "Stores", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: null,
    traps: [],
  },

  headline:
    "Stores that spend more on ads tend to sell more, about $6,000 more a month for each extra $1,000. The top seller isn’t the biggest spender. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-past-fifty",
      prompt: "One store sits past the last ad-spend label, $50K. How should the reading treat it?",
      about: { trap: null, axis: "x", seriesId: "stores" },
      spotlight: pastFifty,
      choices: [
        { id: "scale", label: "About $58K, reading it on the same scale" },
        { id: "leave-out", label: "Over $50K: leave it out of the trend" },
      ],
      bestGuessChoiceId: "scale",
      affectsClaimIds: ["c2"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Stores that spend more on ads tend to sell more.",
      basis: "interpretation",
      value: null,
      evidence: [{ kind: "range", region: allStores, label: "All 24 stores" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c2",
      text: "Roughly, each extra $1,000 of ad spend goes with about $6,000 more in monthly sales.",
      basis: "calculated",
      value: { number: 6000, unit: "dollars" },
      evidence: [
        { kind: "point", region: store10, label: "$10K spend, about $110K sales" },
        { kind: "point", region: store44, label: "$44K spend, about $312K sales" },
      ],
      dependsOnQuestionIds: ["q-past-fifty"],
      status: "unconfirmed",
      assumption: "Reads the store past $50K at about $58K",
    },
    {
      id: "c3",
      text: "The top-selling store, about $380K, spends about $42K, not the most.",
      basis: "read",
      value: { number: 380, unit: "thousand dollars" },
      evidence: [{ kind: "point", region: topSeller, label: "About $42K spend, $380K sales" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "The chart shows stores that spend more also sell more. It can’t say the ads caused the sales; bigger stores may simply spend more.",
      kind: "causation",
      trap: null,
      questionId: null,
    },
    {
      id: "l2",
      text: "The chart doesn’t say which month or year.",
      kind: "missing_time_range",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "Values are estimated from the dots’ positions, to within about $2K spend and $10K sales.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
