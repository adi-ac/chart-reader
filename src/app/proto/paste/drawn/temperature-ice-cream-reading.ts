// PROTOTYPE (2026-11-25): the reading of drawn sample 7 (temperature-ice-cream.svg, invented
// data; SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call.
// Every region is measured off the SVG. Delete with src/app/proto.
//
// Months 37.3px apart, January at x 74.7. Left axis 0 to 30°C, right axis 0 (unlabeled) to 60
// thousand cones, sharing gridlines: 0 at y 340.5, the top at 80.5. Temperature (the darker blue)
// peaks at (298.7, 106.5); sales (the lighter blue) at (298.7, 89.2).
import type { ChartReading } from "@/lib/reading/contract";
import { box, dot } from "./box";

const tempJuly = dot(298.7, 106.5);
const tempJanuary = dot(74.7, 314.5);
const salesJanuary = dot(74.7, 305.8);
const salesJuly = dot(298.7, 89.2);
// Both lines over the summer, May to September, from 6px outside their dots.
const summer = box(218, 83, 162, 112);
const rightTicks = box(508, 160, 30, 102); // "40" and "20", the right axis's lower labels
const leftTicks = box(26, 74, 26, 274);
// The right axis labels and both lines' December ends.
const rightAxisAndEnds = box(476, 74, 64, 240);
// The bottom of the right axis, where its 0 would be.
const rightAxisBottom = box(506, 326, 34, 26);

const ASSUMES_LIGHT = "Assumes the lighter line uses the right axis";

export const temperatureIceCreamReading: ChartReading = {
  path: "read",
  chart: {
    type: "line",
    title: "Temperature and ice cream sales",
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
        ticks: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      },
      {
        id: "y",
        side: "left",
        title: "°C",
        unit: "°C",
        scale: "linear",
        shown: true,
        min: 0,
        max: 30,
        ticks: ["0", "10", "20", "30"],
      },
      {
        id: "y2",
        side: "right",
        title: "Cones sold, thousands",
        unit: "thousand cones",
        scale: "linear",
        shown: true,
        min: 0,
        max: 60,
        ticks: ["20", "40", "60"],
      },
    ],
    series: [
      { id: "temperature", name: "Temperature", color: "blue", axis: "y" },
      { id: "sales", name: "Cones sold", color: "blue", axis: "y2" },
    ],
    stacked: false,
    timeRange: "2025",
    traps: [
      {
        type: "dual_axes",
        axis: "y2",
        status: "asked",
        questionId: "q-line-axis",
        truncation: null,
        axisStart: null,
        detail: "Two lines in close blues share one plot with two axes. The legend names them, but its swatches are hard to tell apart.",
        evidence: [rightTicks, leftTicks],
      },
      {
        type: "truncated_axis",
        axis: "y2",
        status: "asked",
        questionId: "q-right-start",
        truncation: null,
        axisStart: null,
        detail: "The right axis’s lowest label is 20 and its bottom gridline is unlabeled. The 20-point steps say it’s 0.",
        evidence: [rightAxisBottom],
      },
    ],
  },

  headline:
    "Ice cream sales rose and fell with the temperature through 2025, from about 8,000 cones in January to about 58,000 in July. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-line-axis",
      prompt: "Which line uses the right axis, cones sold?",
      about: { trap: "dual_axes", axis: "y2", seriesId: "sales" },
      spotlight: rightAxisAndEnds,
      choices: [
        { id: "lighter", label: "The lighter blue line" },
        { id: "darker", label: "The darker blue line" },
      ],
      bestGuessChoiceId: "lighter",
      affectsClaimIds: ["c1", "c2", "c3"],
    },
    {
      id: "q-right-start",
      prompt: "The right axis’s bottom gridline isn’t labeled. Does it start at 0 or at 20?",
      about: { trap: "truncated_axis", axis: "y2", seriesId: "sales" },
      spotlight: rightAxisBottom,
      choices: [
        { id: "zero", label: "At 0, like the left axis" },
        { id: "twenty", label: "At 20" },
      ],
      bestGuessChoiceId: "zero",
      affectsClaimIds: ["c2"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Temperature peaked in July at about 27°C, from about 3°C in January.",
      basis: "read",
      value: { number: 27, unit: "°C" },
      evidence: [
        { kind: "point", region: tempJuly, label: "July, about 27°C" },
        { kind: "point", region: tempJanuary, label: "January, about 3°C" },
      ],
      dependsOnQuestionIds: ["q-line-axis"],
      status: "unconfirmed",
      assumption: "Assumes the darker line is temperature",
    },
    {
      id: "c2",
      text: "Sales rose from about 8,000 cones in January to about 58,000 in July, about 7 times as many.",
      basis: "calculated",
      value: { number: 7, unit: "times" },
      evidence: [
        { kind: "point", region: salesJanuary, label: "January, about 8,000" },
        { kind: "point", region: salesJuly, label: "July, about 58,000" },
      ],
      dependsOnQuestionIds: ["q-line-axis", "q-right-start"],
      status: "unconfirmed",
      assumption: "Assumes the lighter line uses the right axis, from 0",
    },
    {
      id: "c3",
      text: "Sales rose and fell with the temperature through the year.",
      basis: "interpretation",
      value: null,
      evidence: [{ kind: "range", region: summer, label: "May to September" }],
      dependsOnQuestionIds: ["q-line-axis"],
      status: "unconfirmed",
      assumption: ASSUMES_LIGHT,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "Two different scales share one plot. Don’t compare the lines’ heights or where they cross.",
      kind: "trap",
      trap: "dual_axes",
      questionId: "q-line-axis",
    },
    {
      id: "l2",
      text: "If the right axis starts at 20, sales vary far less than the line suggests.",
      kind: "trap",
      trap: "truncated_axis",
      questionId: "q-right-start",
    },
    {
      id: "l3",
      text: "Warmer months and higher sales go together here. The chart can’t say heat caused the sales; summer holidays could too.",
      kind: "causation",
      trap: null,
      questionId: null,
    },
    {
      id: "l4",
      text: "No values are printed, so each is estimated against the gridlines.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
