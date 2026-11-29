// The reading of the drawn ferry sample chart (src/app/test-screen/sample-chart.svg,
// invented data), as a contract reading (src/lib/reading/contract.ts), the shape the read
// returns. No AI call made this: it's written by hand. /test-screen turns it into the
// screen through toReadingScreen (src/lib/reading/screen.ts), the same path a real reading
// takes.
//
// Every region is measured off the SVG (560 × 400) and given as fractions of it. The image
// itself is imported by the page, so this file stays plain data the tests can load.
//
// The state it shows is mid-flow: one question answered (the fare axis's start, limit B)
// and one still open (which axis the line uses, limit A), so every status the screen can
// show except Unreadable appears. Nothing on this clean drawing is unreadable.
import type { ChartReading, Region } from "@/lib/reading/contract";
import type { Answers } from "@/lib/reading/screen";

// A box in the SVG's own units, as fractions of it.
const box = (x: number, y: number, width: number, height: number): Region => ({
  x: x / 560,
  y: y / 400,
  width: width / 560,
  height: height / 400,
});

// The drawing's parts the reading points at.
const bar2019 = box(68, 132, 40, 208);
const bar2020 = box(132, 262, 40, 78);
const bar2025 = box(452, 110.3, 40, 229.7);
// The 2020 to 2024 bars, from 6px outside the outer bars to 4px above the 2024 bar's top
// and 6px below the axis.
const bars2020to2024 = { x: 0.225, y: 0.2975, width: 0.55, height: 0.565 };
const fare2019 = box(84, 249.3, 8, 8);
const fare2025 = box(468, 93.3, 8, 8);
const leftTicks = box(32, 74, 20, 274);
const rightTicks = box(510, 74, 30, 274);
const fareTick200 = box(510, 334, 26, 12);

export const ferryReading: ChartReading = {
  path: "read",
  chart: {
    type: "bar",
    title: "City ferry: riders and fares",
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
        ticks: ["2019", "2020", "2021", "2022", "2023", "2024", "2025*"],
      },
      {
        id: "y",
        side: "left",
        title: "Riders, thousands",
        unit: "thousand riders a day",
        scale: "linear",
        shown: true,
        min: 0,
        max: 30,
        ticks: ["0", "10", "20", "30"],
      },
      {
        id: "y2",
        side: "right",
        title: "Fare, $",
        unit: "dollars",
        scale: "linear",
        shown: true,
        min: 2,
        max: 3.5,
        ticks: ["2.00", "2.50", "3.00", "3.50"],
      },
    ],
    series: [
      { id: "riders", name: "Average daily riders", color: "blue", axis: "y" },
      { id: "fare", name: "Average fare", color: "red", axis: "y2" },
    ],
    stacked: false,
    timeRange: "2019 to mid-2025",
    traps: [
      {
        type: "dual_axes",
        axis: "y2",
        status: "asked",
        questionId: "q-line-axis",
        truncation: null,
        axisStart: null,
        detail: "The bars use the left axis, 0 to 30 thousand, and the line seems to use the right axis, $2.00 to $3.50. The subtitle says so, but the line isn't labelled.",
        evidence: [rightTicks, leftTicks],
      },
      {
        type: "truncated_axis",
        axis: "y2",
        status: "asked",
        questionId: "q-fare-start",
        truncation: "nonzero_start",
        axisStart: 2,
        detail: "The fare axis's lowest label is 2.00, so the line's height overstates the fare's rise.",
        evidence: [fareTick200],
      },
    ],
  },

  headline:
    "The ferry carries about 26,500 riders a day, more than before its 2020 drop. The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing.",

  questions: [
    {
      id: "q-line-axis",
      prompt: "Which axis does the red line use?",
      about: { trap: "dual_axes", axis: "y2", seriesId: "fare" },
      spotlight: rightTicks,
      choices: [
        { id: "right", label: "The right axis, $2.00 to $3.50" },
        { id: "left", label: "The left axis, 0 to 30" },
      ],
      bestGuessChoiceId: "right",
      affectsClaimIds: ["c4"],
    },
    {
      id: "q-fare-start",
      prompt: "Does the fare axis start at $2.00 or at 0?",
      about: { trap: "truncated_axis", axis: "y2", seriesId: "fare" },
      spotlight: fareTick200,
      choices: [
        { id: "two", label: "The fare axis starts at $2.00" },
        { id: "zero", label: "It starts at 0" },
      ],
      bestGuessChoiceId: "two",
      affectsClaimIds: [],
    },
  ],

  claims: [
    {
      id: "c1",
      text: "In 2019 the ferry carried about 24,000 riders a day, before falling to about 9,000 in 2020, the lowest year on the chart.",
      basis: "read",
      value: { number: 24000, unit: "riders a day" },
      evidence: [
        { kind: "bar", region: bar2019, label: "2019, about 24,000" },
        { kind: "bar", region: bar2020, label: "2020, about 9,000" },
      ],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c2",
      text: "Riders rose every year after 2020, from about 9,000 to about 25,000 a day in 2024: nearly three times as many.",
      basis: "calculated",
      value: null,
      evidence: [{ kind: "range", region: bars2020to2024, label: "2020 to 2024" }],
      dependsOnQuestionIds: [],
      status: "clear",
      assumption: null,
    },
    {
      id: "c3",
      text: "The 2025 bar is about 26,500 riders a day, above 2019’s 24,000. It covers only January to June, so the full year could differ.",
      basis: "read",
      value: { number: 26500, unit: "riders a day" },
      evidence: [{ kind: "bar", region: bar2025, label: "2025, first half" }],
      dependsOnQuestionIds: [],
      status: "unconfirmed",
      assumption: "A half year against full years",
    },
    {
      id: "c4",
      text: "The average fare rose from about $2.50 in 2019 to about $3.40 in 2025, a rise of about 36%.",
      basis: "calculated",
      value: { number: 36, unit: "%" },
      evidence: [
        { kind: "point", region: fare2019, label: "2019 fare, about $2.50" },
        { kind: "point", region: fare2025, label: "2025 fare, about $3.40" },
      ],
      dependsOnQuestionIds: ["q-line-axis"],
      status: "unconfirmed",
      assumption: "Assumes the line uses the right axis",
    },
  ],

  limits: [
    {
      id: "l1",
      text: "Two different scales share one plot. Don’t compare the line’s height with the bars; where the line crosses the bars means nothing.",
      kind: "trap",
      trap: "dual_axes",
      questionId: "q-line-axis",
    },
    {
      id: "l2",
      text: "The fare axis starts at $2.00, not 0, so the line climbs faster than the fare did. $2.50 to $3.40 is a 36% rise, though the line nearly triples in height.",
      kind: "trap",
      trap: "truncated_axis",
      questionId: "q-fare-start",
    },
    {
      id: "l3",
      text: "The 2025 values cover January to June only, so neither the bar nor the fare shows the whole year.",
      kind: "data_caveat",
      trap: null,
      questionId: null,
    },
    {
      id: "l4",
      text: "No values are printed on the bars or the line, so every number here is estimated against the gridlines, to within about 500 riders or 5 cents.",
      kind: "assumption",
      trap: null,
      questionId: null,
    },
    {
      id: "l5",
      text: "Riders and fares rose over the same years. The chart can’t say whether one caused the other, or what else changed.",
      kind: "causation",
      trap: null,
      questionId: null,
    },
  ],
};

// The fare axis's start was answered with the best guess; which axis the line uses is open.
export const ferryAnswers: Answers = { "q-fare-start": { choiceId: "two" } };
