// PROTOTYPE (2026-11-25): the reading of drawn sample 5 (delivery-times.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// Bins 10 wide, 60px, 0 at x 72; the 60+ bar sits past the last tick (60, x 432), at 438 to 496.
// Counts: 0 at the baseline (y 340.5) to 400 at 100.5, 0.6px an order.
import type { ChartReading } from "@/lib/reading/contract";
import { box } from "./box";

const bin20to30 = box(193, 142.5, 58, 198);
const bins0to30 = box(67, 136.5, 190, 210); // the first three bars, from 6px outside them
const bins50up = box(367, 286.5, 135, 60); // 50–60 and 60+, from 6px outside them
const ticks20and30 = box(182, 347, 80, 14); // the "20" and "30" tick labels
// The 60+ bar and its label.
const bar60plus = box(432, 286, 70, 76);
const timeAxisTitle = box(254, 364, 84, 14); // "Delivery time", with no unit

export const deliveryTimesReading: ChartReading = {
  path: "read",
  chart: {
    type: "histogram",
    title: "Delivery times",
    axes: [
      {
        id: "x",
        side: "bottom",
        title: "Delivery time",
        unit: null,
        scale: "linear",
        shown: true,
        min: 0,
        max: 60,
        ticks: ["0", "10", "20", "30", "40", "50", "60", "60+"],
      },
      {
        id: "y",
        side: "left",
        title: "Orders",
        unit: "orders",
        scale: "linear",
        shown: true,
        min: 0,
        max: 400,
        ticks: ["0", "100", "200", "300", "400"],
      },
    ],
    series: [{ id: "orders", name: "Orders", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: null,
    traps: [
      {
        type: "missing_axis_or_units",
        axis: "x",
        status: "stated",
        questionId: null,
        truncation: null,
        axisStart: null,
        detail: "The time axis is titled “Delivery time” with no unit.",
        evidence: [timeAxisTitle],
      },
    ],
  },

  headline:
    "Most of the 1,200 orders arrived in 10 to 40, with 20 to 30 the most common. About 1 in 8 took 50 or more. The time axis has no unit.",

  questions: [
    {
      id: "q-60-plus",
      prompt: "The last bar, “60+”, sits past the axis’s last label. How should the reading treat it?",
      about: { trap: null, axis: "x", seriesId: "orders" },
      spotlight: bar60plus,
      choices: [
        { id: "open", label: "As 60 and over, with no upper limit" },
        { id: "bin", label: "As 60 to 70, like the other bins" },
      ],
      bestGuessChoiceId: "open",
      affectsClaimIds: ["c4"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "The most common time is 20 to 30, with about 330 orders, about 28%.",
      basis: "read",
      value: { number: 330, unit: "orders" },
      evidence: [{ kind: "bar", region: bin20to30, label: "20 to 30, about 330" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c2",
      text: "About 670 orders, 56%, arrived in under 30.",
      basis: "calculated",
      value: { number: 670, unit: "orders" },
      evidence: [{ kind: "range", region: bins0to30, label: "0 to 30" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c3",
      text: "The median falls in the 20 to 30 bin.",
      basis: "calculated",
      value: null,
      evidence: [{ kind: "label", region: ticks20and30, label: "20 to 30" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c4",
      text: "About 150 orders, 1 in 8, took 50 or more, and about 80 took 60 or more with no upper limit shown.",
      basis: "calculated",
      value: { number: 150, unit: "orders" },
      evidence: [{ kind: "range", region: bins50up, label: "50 and over" }],
      dependsOnQuestionIds: ["q-60-plus"],
      status: "unconfirmed",
      assumption: "Treats 60+ as 60 and over, with no upper limit",
    },
  ],

  limits: [
    {
      id: "l1",
      text: "The axis doesn’t say whether these are minutes or hours.",
      kind: "missing_units",
      trap: null,
      questionId: null,
    },
    {
      id: "l2",
      text: "The chart doesn’t say when these orders were placed.",
      kind: "missing_time_range",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "Counts are estimated against gridlines 100 apart, to within about 10 orders.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
