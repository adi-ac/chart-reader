// The reading of the drawn ferry sample chart (src/app/components/sample-chart.svg,
// invented data), as the /test-screen route shows it. No AI call made this: it's written by
// hand so the reading screen can be checked with real components fed by data.
//
// The state it shows is mid-flow: one question answered (limit B, the fare axis start)
// and one still open (limit A, which axis the line uses), so every status the screen can
// show except Unreadable appears. Nothing on this clean drawing is unreadable.
//
// The shape is the screen's, not the reading contract's (src/lib/reading/contract.ts).
// The contract has no subheading, no range text, no Confirmed state, no tag for a limit
// and no single mark point, so a real screen needs a mapping the docs don't define yet
// (docs/design/gaps.md, "The reading contract doesn't feed the screen").
import type { StaticImageData } from "next/image";
import type { ClaimTagKind, LimitTagKind, StatusKind } from "@/components/ui";
import chart from "@/app/components/sample-chart.svg";

type ClaimId = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type LimitId = "A" | "B" | "C" | "D" | "E";

// A mark's center, as a fraction of the image's width and height (0–1).
type Point = { x: number; y: number };
// A span of the image, as fractions of its width and height (0–1, from the top-left).
type Range = { x: number; y: number; width: number; height: number };

type Status = { kind: StatusKind; words?: string };

type Note<Id, Tag> = {
  id: Id;
  text: string;
  tag: Tag;
  // The span of the chart the note covers (NoteRange).
  range: string;
  status: Status | null;
  // Where the mark sits on the chart. Null for a limit that covers the whole chart.
  mark: Point | null;
  // The span the note covers, outlined on the chart (ChartMark's range variant).
  span?: Range;
  // What a screen reader hears on the chart mark: "Claim 1: 2019, about 24,000 riders a day".
  markDescription: string;
  // Whether the note offers "Not right?": claims only, and not while a question they depend
  // on is open (docs/decisions/reading.md).
  correctable: boolean;
};

export type ClaimNote = Note<ClaimId, ClaimTagKind> & { mark: Point };
export type LimitNote = Note<LimitId, LimitTagKind>;

export type ReadingFixture = {
  image: StaticImageData;
  alt: string;
  overline: string;
  headline: string;
  subheading: string;
  claims: ClaimNote[];
  limits: LimitNote[];
};

export const ferryReading: ReadingFixture = {
  image: chart,
  alt: "Bar chart titled City ferry: riders and fares. Average daily riders as blue bars on the left axis, 0 to 30 thousand, and average fare as a red line on the right axis, $2.00 to $3.50, from 2019 to 2025. The 2025 bar covers January to June.",
  // A word joiner (U+2060) after the hyphen in "mid-2025", so the overline never breaks
  // there. Not the non-breaking hyphen (U+2011): Chivo Mono has no glyph for it, so it would
  // be drawn from a fallback font. The word joiner draws nothing and keeps the font's hyphen.
  overline: "Dual-axis bar chart · 2019 to mid-\u20602025",
  headline: "The ferry carries about 26,500 riders a day, more than before its 2020 drop.",
  subheading:
    "The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing.",

  claims: [
    {
      id: "1",
      text: "In 2019 the ferry carried about 24,000 riders a day, before falling to about 9,000 in 2020, the lowest year on the chart.",
      tag: "read-off-chart",
      range: "2019 to 2020",
      status: null,
      // Just above the 2019 bar's top, clear of it.
      mark: { x: 0.157, y: 0.255 },
      markDescription: "Claim 1: 2019, about 24,000 riders a day",
      correctable: true,
    },
    {
      id: "2",
      text: "Riders rose every year after 2020, from about 9,000 to about 25,000 a day in 2024: nearly three times as many.",
      tag: "calculated",
      range: "2020 to 2024",
      status: null,
      // The mark sits inside the range, in the empty space over the low 2020 bar and left of
      // the 2021 bar, clear of the range's edges. The range outlines the 2020 to 2024 bars,
      // from 6px outside the outer bars to 4px above the 2024 bar's top and 6px below the axis.
      mark: { x: 0.3214, y: 0.475 },
      span: { x: 0.225, y: 0.2975, width: 0.55, height: 0.565 },
      markDescription: "Claim 2: 2020 to 2024, riders nearly tripled",
      correctable: true,
    },
    {
      id: "3",
      text: "The 2025 bar is about 26,500 riders a day, above 2019’s 24,000. It covers only January to June, so the full year could differ.",
      tag: "read-off-chart",
      range: "2025, first half",
      status: { kind: "unconfirmed", words: "Unconfirmed: a half year against full years" },
      // Beside the 2025 bar's top, in the right axis's gap between 3.50 and 3.00.
      mark: { x: 0.9464, y: 0.31 },
      markDescription: "Claim 3: 2025, about 26,500 riders a day",
      correctable: true,
    },
    {
      id: "4",
      text: "The average fare rose from about $2.50 in 2019 to about $3.40 in 2025, a rise of about 36%.",
      tag: "calculated",
      range: "$2.50 to $3.40",
      // Depends on limit A's open question: which axis the red line uses.
      status: { kind: "question" },
      // Above the line's last stretch (2024 to 2025), clear of claim 2's range.
      mark: { x: 0.7571, y: 0.215 },
      markDescription: "Claim 4: the fare, about $2.50 to about $3.40",
      correctable: false,
    },
  ],

  limits: [
    {
      id: "A",
      text: "Two different scales share one plot. Don’t compare the line’s height with the bars; where the line crosses the bars means nothing.",
      tag: "misleading-axis",
      range: "Bars: left axis · line: right axis",
      status: { kind: "question" },
      // On the 2022 bar, just under where the line crosses its top.
      mark: { x: 0.5179, y: 0.53 },
      markDescription: "Limit A: two axes share one plot",
      correctable: false,
    },
    {
      id: "B",
      text: "The fare axis starts at $2.00, not 0, so the line climbs faster than the fare did. $2.50 to $3.40 is a 36% rise, though the line nearly triples in height.",
      tag: "misleading-axis",
      range: "Fare axis $2.00–$3.50",
      status: { kind: "confirmed", words: "Confirmed: the fare axis starts at $2.00" },
      // Right under the "2.00" label, the value the limit is about.
      mark: { x: 0.9464, y: 0.9325 },
      markDescription: "Limit B: the fare axis starts at $2.00",
      correctable: false,
    },
    {
      id: "C",
      text: "The 2025 values cover January to June only, so neither the bar nor the fare shows the whole year.",
      tag: "gap-in-data",
      range: "2025, first half",
      status: null,
      // Beside the lighter 2025 bar, in the right axis's gap between 3.00 and 2.50.
      mark: { x: 0.9464, y: 0.5275 },
      markDescription: "Limit C: 2025 is January to June only",
      correctable: false,
    },
    {
      id: "D",
      text: "No values are printed on the bars or the line, so every number here is estimated against the gridlines, to within about 500 riders or 5 cents.",
      tag: "unchecked-value",
      range: "Whole chart",
      status: null,
      mark: null,
      markDescription: "Limit D covers the whole chart",
      correctable: false,
    },
    {
      id: "E",
      text: "Riders and fares rose over the same years. The chart can’t say whether one caused the other, or what else changed.",
      tag: "missing-context",
      range: "Whole chart",
      status: null,
      mark: null,
      markDescription: "Limit E covers the whole chart",
      correctable: false,
    },
  ],
};
