// PROTOTYPE (2026-11-25): the reading of drawn sample 3 (electricity-sources.svg, invented
// data; SPEC.md), written by hand in the contract's shape, as the ferry's is. No model call.
// Every region is measured off the SVG. Delete with src/app/proto.
//
// The axis: 0 at the baseline (y 340.5) to 100 at 110.5, 2.3px a unit. Years from 2015 at x 80,
// 44px apart. Stacked tops in 2015: gas 202.5, wind 179.5, solar 174.9; in 2025: gas 237, wind
// 168, solar 122.
import type { ChartReading } from "@/lib/reading/contract";
import { box } from "./box";

const wind2015 = box(74, 179.5, 12, 23);
const solar2025 = box(514, 122, 12, 46);
const gas2025 = box(514, 237, 12, 103.5);
// The top edge, 2015 to 2025, from 4px outside its ends.
const topEdge = box(76, 118, 448, 61);
// Where the wind band meets the gas band in 2025.
const windMeetsGas2025 = box(502, 225, 26, 24);
const axisTitle = box(22, 62, 60, 14); // "Generation", with no unit

const ASSUMES_STACKED = "Assumes each band sits on the one below";

export const electricitySourcesReading: ChartReading = {
  path: "read",
  chart: {
    type: "area",
    title: "Electricity generation by source",
    axes: [
      {
        id: "x",
        side: "bottom",
        title: null,
        unit: null,
        scale: "time",
        shown: true,
        min: 2015,
        max: 2025,
        ticks: ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"],
      },
      {
        id: "y",
        side: "left",
        title: "Generation",
        unit: null,
        scale: "linear",
        shown: true,
        min: 0,
        max: 100,
        ticks: ["0", "20", "40", "60", "80", "100"],
      },
    ],
    series: [
      { id: "gas", name: "Gas", color: "grey", axis: "y" },
      { id: "wind", name: "Wind", color: "blue", axis: "y" },
      { id: "solar", name: "Solar", color: "orange", axis: "y" },
    ],
    stacked: true,
    timeRange: "2015 to 2025",
    traps: [
      {
        type: "stacked",
        axis: "y",
        status: "asked",
        questionId: "q-stacked",
        truncation: null,
        axisStart: null,
        detail: "The bands are translucent, so they could be stacked, each on the one below, or each drawn up from zero and overlapping.",
        evidence: [windMeetsGas2025],
      },
      {
        type: "missing_axis_or_units",
        axis: "y",
        status: "stated",
        questionId: null,
        truncation: null,
        axisStart: null,
        detail: "The axis is titled “Generation” with no unit.",
        evidence: [axisTitle],
      },
    ],
  },

  headline:
    "Wind tripled and solar grew about tenfold from 2015 to 2025, while gas fell by about a quarter but stayed the largest source. All values are estimated from the drawing, in an unknown unit.",

  questions: [
    {
      id: "q-stacked",
      prompt: "Are the colored areas stacked on top of each other, or each drawn up from zero and overlapping?",
      about: { trap: "stacked", axis: "y", seriesId: "wind" },
      spotlight: windMeetsGas2025,
      choices: [
        { id: "stacked", label: "Stacked: each band sits on the one below" },
        { id: "overlapping", label: "Overlapping: each is drawn from zero" },
      ],
      bestGuessChoiceId: "stacked",
      affectsClaimIds: ["c1", "c2", "c3", "c4"],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "Wind tripled, from about 10 to about 30.",
      basis: "calculated",
      value: { number: 3, unit: "times" },
      evidence: [{ kind: "range", region: wind2015, label: "Wind in 2015, about 10" }],
      dependsOnQuestionIds: ["q-stacked"],
      status: "unconfirmed",
      assumption: ASSUMES_STACKED,
    },
    {
      id: "c2",
      text: "Solar grew about tenfold, from about 2 to about 20.",
      basis: "calculated",
      value: { number: 10, unit: "times" },
      evidence: [{ kind: "range", region: solar2025, label: "Solar in 2025, about 20" }],
      dependsOnQuestionIds: ["q-stacked"],
      status: "unconfirmed",
      assumption: ASSUMES_STACKED,
    },
    {
      id: "c3",
      text: "Gas fell by about a quarter, from about 60 to about 45, but was still the largest source in 2025.",
      basis: "calculated",
      value: { number: 25, unit: "%" },
      evidence: [{ kind: "range", region: gas2025, label: "Gas in 2025, about 45" }],
      dependsOnQuestionIds: ["q-stacked"],
      status: "unconfirmed",
      assumption: ASSUMES_STACKED,
    },
    {
      id: "c4",
      text: "Total generation, the top edge, rose from about 72 to about 95.",
      basis: "read",
      value: { number: 95, unit: null },
      evidence: [{ kind: "range", region: topEdge, label: "The top edge, 2015 to 2025" }],
      dependsOnQuestionIds: ["q-stacked"],
      status: "unconfirmed",
      assumption: ASSUMES_STACKED,
    },
  ],

  limits: [
    {
      id: "l1",
      text: "In a stacked chart each source is its band’s thickness, not the height of its top edge.",
      kind: "trap",
      trap: "stacked",
      questionId: "q-stacked",
    },
    {
      id: "l2",
      text: "The axis has no unit, so these are amounts in an unknown unit (perhaps terawatt-hours).",
      kind: "missing_units",
      trap: null,
      questionId: null,
    },
    {
      id: "l3",
      text: "Values are estimated against gridlines 20 apart, to within about 2.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
    {
      id: "l4",
      text: "Only three sources are shown, so the total may not be all generation.",
      kind: "data_caveat",
      trap: null,
      questionId: null,
    },
  ],
};
