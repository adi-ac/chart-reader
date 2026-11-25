// PROTOTYPE (2026-11-25): the reading of drawn sample 1 (notely-users.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// The log scale: 1K at the unlabeled baseline (y 340.5), 10K at 253.8, 100K at 167.2 (the
// unlabeled middle gridline), 1M at 80.5: 86.67px a decade. Points from 2016 at x 80, 44px a year.
import type { ChartReading } from "@/lib/reading/contract";
import { box, dot } from "./box";

const p2016 = dot(80, 299.1);
const p2019to2020 = box(204, 141.5, 60, 63.7); // the 2019 point (212, 197.2) to the 2020 point (256, 149.5)
const p2024 = dot(432, 99.1);
const p2025 = dot(476, 93.9);
const p2026 = dot(520, 89.9); // the open forecast point
// The middle gridline's left end, where its label would be, and the start of the line.
const middleGridline = box(22, 157, 120, 20);
const scaleLabels = box(22, 74, 30, 186); // "1M" and "10K"

export const notelyUsersReading: ChartReading = {
  path: "read",
  chart: {
    type: "line",
    title: "Notely: monthly active users",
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
        ticks: ["2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026*"],
      },
      {
        id: "y",
        side: "left",
        title: "Users",
        unit: "users",
        scale: "log",
        shown: true,
        min: 1000,
        max: 1000000,
        ticks: ["10K", "1M"],
      },
    ],
    series: [{ id: "users", name: "Monthly active users", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: "2016 to 2026",
    traps: [
      {
        type: "log_scale",
        axis: "y",
        status: "asked",
        questionId: "q-scale",
        truncation: null,
        axisStart: null,
        detail: "Only 10K and 1M are labeled. The unlabeled gridline halfway between them is 100K on a log scale, or about 505K on an even one, and the plot runs on below 10K without a label.",
        evidence: [middleGridline, scaleLabels],
      },
    ],
  },

  headline:
    "Notely grew from about 3,000 users in 2016 to about 700,000 in 2025, with its biggest jump in 2020. Growth has slowed since 2021, and the chart forecasts about 780,000 for 2026. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-scale",
      prompt: "The middle gridline isn’t labeled. Is it 100K, with each gridline 10 times the one below, or about 500K, an even scale?",
      about: { trap: "log_scale", axis: "y", seriesId: "users" },
      spotlight: middleGridline,
      choices: [
        { id: "log", label: "100K: each gridline is 10 times the one below" },
        { id: "even", label: "About 500K: an even scale" },
      ],
      bestGuessChoiceId: "log",
      affectsClaimIds: ["c1", "c2", "c3", "c4"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Users grew from about 3,000 in 2016 to about 700,000 in 2025, roughly 230 times as many.",
      basis: "calculated",
      value: { number: 230, unit: "times" },
      evidence: [
        { kind: "point", region: p2016, label: "2016, about 3,000" },
        { kind: "point", region: p2025, label: "2025, about 700,000" },
      ],
      dependsOnQuestionIds: ["q-scale"],
      status: "unconfirmed",
      assumption: "Assumes each gridline is 10 times the one below",
    },
    {
      id: "c2",
      text: "The biggest jump was 2019 to 2020, from about 45,000 to about 160,000, more than tripling in a year.",
      basis: "calculated",
      value: { number: 160000, unit: "users" },
      evidence: [{ kind: "range", region: p2019to2020, label: "2019 to 2020" }],
      dependsOnQuestionIds: ["q-scale"],
      status: "unconfirmed",
      assumption: "Assumes each gridline is 10 times the one below",
    },
    {
      id: "c3",
      text: "Growth slowed after 2021: from 2024 to 2025 users rose about 15%, from about 610,000 to 700,000.",
      basis: "calculated",
      value: { number: 15, unit: "%" },
      evidence: [
        { kind: "point", region: p2024, label: "2024, about 610,000" },
        { kind: "point", region: p2025, label: "2025, about 700,000" },
      ],
      dependsOnQuestionIds: ["q-scale"],
      status: "unconfirmed",
      assumption: "Assumes each gridline is 10 times the one below",
    },
    {
      id: "c4",
      text: "The chart forecasts about 780,000 users at the end of 2026.",
      basis: "read",
      value: { number: 780000, unit: "users" },
      evidence: [{ kind: "point", region: p2026, label: "2026 forecast" }],
      dependsOnQuestionIds: ["q-scale"],
      status: "unconfirmed",
      assumption: "Assumes each gridline is 10 times the one below",
    },
  ],

  limits: [
    {
      id: "l1",
      text: "On a log scale equal heights mean equal growth rates, not equal numbers of users. The line’s flattening after 2021 is slower growth, not a fall.",
      kind: "trap",
      trap: "log_scale",
      questionId: "q-scale",
    },
    { id: "l2", text: "2026 is a forecast, not a count.", kind: "data_caveat", trap: null, questionId: null },
    {
      id: "l3",
      text: "The redesign is marked in 2020, the year of the biggest jump. The chart can’t say the redesign caused it.",
      kind: "causation",
      trap: null,
      questionId: null,
    },
    {
      id: "l4",
      text: "Only two gridlines are labeled, so values between them are estimated, to within about 10%.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
