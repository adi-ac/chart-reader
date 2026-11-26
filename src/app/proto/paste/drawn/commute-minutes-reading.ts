// PROTOTYPE (2026-11-25): the reading of drawn sample 2 (commute-minutes.svg, invented data;
// SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call. Every
// region is measured off the SVG. Delete with src/app/proto.
//
// The axis: 20 at the baseline (y 340.5) to 40 at 150.5, 9.5px a minute, with an unlabeled strip
// above 40. Bars 36px wide, 60px apart, Riverton's at x 68.
import type { ChartReading } from "@/lib/reading/contract";
import { box } from "./box";

const riverton = box(68, 302.5, 36, 38);
const metroBay = box(488, 93.5, 36, 247);
const metroBayAbove40 = box(488, 93.5, 36, 57); // the part of the bar past the top label
// Ashford to Westvale, from 6px outside the outer bars to 6px above Westvale's top.
const ashfordToWestvale = box(122, 163.5, 348, 177);
// Metro Bay's top and the "40" label, across the plot at the top gridline.
const metroTopAnd40 = box(26, 86, 504, 74);
const label20 = box(30, 333, 22, 14);
const tickLabels = box(26, 143, 28, 204); // "40" down to "20"

export const commuteMinutesReading: ChartReading = {
  path: "read",
  chart: {
    type: "bar",
    title: "Average one-way commute",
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
        ticks: ["Riverton", "Ashford", "Lakeside", "Northgate", "Elm Park", "Harbor City", "Westvale", "Metro Bay"],
      },
      {
        id: "y",
        side: "left",
        title: "Minutes",
        unit: "minutes",
        scale: "linear",
        shown: true,
        min: 20,
        max: 40,
        ticks: ["20", "25", "30", "35", "40"],
      },
    ],
    series: [{ id: "commute", name: "Average one-way commute", color: "blue", axis: "y" }],
    stacked: false,
    timeRange: null,
    traps: [
      {
        type: "truncated_axis",
        axis: "y",
        status: "stated",
        questionId: null,
        truncation: "nonzero_start",
        axisStart: 20,
        detail: "The axis starts at 20 minutes, clearly printed, so the bars exaggerate the differences.",
        evidence: [tickLabels, label20],
      },
    ],
  },

  headline:
    "Metro Bay has the longest average commute, about 46 minutes, and Riverton the shortest, about 24. The axis starts at 20, so the bars exaggerate the gap. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-metro-bay",
      prompt: "Metro Bay’s bar runs past the top label, 40. How should the reading treat it?",
      about: { trap: null, axis: "y", seriesId: "commute" },
      spotlight: metroTopAnd40,
      choices: [
        { id: "scale", label: "About 46 minutes, reading its height on the same scale" },
        { id: "over-40", label: "Just over 40: the top isn’t labeled" },
      ],
      bestGuessChoiceId: "scale",
      affectsClaimIds: ["c1", "c3"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Metro Bay has the longest commute, about 46 minutes.",
      basis: "read",
      value: { number: 46, unit: "minutes" },
      evidence: [{ kind: "bar", region: metroBay, label: "Metro Bay, about 46" }],
      dependsOnQuestionIds: ["q-metro-bay"],
      status: "unconfirmed",
      assumption: "Assumes Metro Bay’s bar is read on the same scale past 40",
    },
    {
      id: "c2",
      text: "Riverton has the shortest, about 24 minutes.",
      basis: "read",
      value: { number: 24, unit: "minutes" },
      evidence: [{ kind: "bar", region: riverton, label: "Riverton, about 24" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c3",
      text: "Metro Bay’s commute is nearly twice Riverton’s (46 against 24 minutes), though its bar is more than 6 times as tall.",
      basis: "calculated",
      value: { number: 1.9, unit: "times" },
      evidence: [
        { kind: "bar", region: metroBayAbove40, label: "Metro Bay, about 46" },
        { kind: "bar", region: riverton, label: "Riverton, about 24" },
      ],
      dependsOnQuestionIds: ["q-metro-bay"],
      status: "unconfirmed",
      assumption: "Assumes Metro Bay’s bar is read on the same scale past 40",
    },
    {
      id: "c4",
      text: "Six of the eight cities average between 27 and 38 minutes.",
      basis: "calculated",
      value: null,
      evidence: [{ kind: "range", region: ashfordToWestvale, label: "Ashford to Westvale" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "The axis starts at 20, not 0, so the bars exaggerate the differences between cities.",
      kind: "trap",
      trap: "truncated_axis",
      questionId: null,
    },
    {
      id: "l2",
      text: "The chart doesn’t say what year or period these averages cover.",
      kind: "missing_time_range",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "No values are printed, so each is estimated against the gridlines, to within about 1 minute.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
  ],
};
