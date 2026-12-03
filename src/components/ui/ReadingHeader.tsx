// ReadingHeader: the overline, the headline (the page's h1) and the subheading.
//
//   <ReadingHeader
//     layout="side"
//     overline="Dual-axis bar chart · 2019 to early 2026"
//     headline="The ferry carries about 26,500 riders a day…"
//     subheading="The airline fare index has climbed to about 116…"
//   />
//
// layout: "stacked" (default) holds the headline to 900px and the subheading to the lede's
// 620px. "side" is for the reading's header, which shares the notes' columns: the headline
// and the subheading set no width of their own and fill the column they sit in, the same
// width as "What it shows" below from 1024px (2026-11-18, docs/decisions/reading.md). The
// page gives it the content width under 1024px, where the header stacks over the chart, and
// the left of the notes' two columns from 1024px, beside the chart. The type doesn't change. ChartFigure takes the same layout
// (docs/design/layout.md).
//
// The overline, headline and subheading are 12px apart while the header stacks over the chart
// and 16px beside it, from 1024px (gap-header, docs/decisions/surfaces.md, 2026-11-18). The
// switch follows the window's width, so a "stacked" header is 16px apart from 1024px too.
//
// The headline wraps pretty at every width: each line runs to the column's edge, and the last
// few are reworked so it doesn't end on one word. Balance, the h1 default, would shorten every
// line to even them out (docs/decisions/type.md, 2026-11-18).
import type { ReactNode } from "react";
import { cx } from "./cx";
import { dropFinalPeriod } from "./headline";
import { Overline } from "./Overline";

export type ReadingHeaderLayout = "stacked" | "side";

export type ReadingHeaderProps = {
  overline: ReactNode;
  // A string headline that is one sentence loses its final period (dropFinalPeriod in
  // ./headline.ts); two or more sentences keep their punctuation. Pass a string, so the rule
  // can apply: other nodes render as given.
  headline: ReactNode;
  subheading?: ReactNode;
  layout?: ReadingHeaderLayout;
  // Ends the header at its last line's baseline (text-box-end), so the space set under it is the
  // space you see (the Walkthrough, 2026-12-02): the subheading's line height adds leading under
  // its letters. "phone": only under 640px (the reading, 2026-12-02, so its subheading → chart
  // gap matches the Walkthrough's there).
  // "not-tablet": on phones and from 1024px, not from 640 to 1023px, where the Walkthrough sets its
  // header as the reading does (2026-12-03).
  trim?: boolean | "phone" | "not-tablet";
};

const headlineWidth: Record<ReadingHeaderLayout, string> = {
  stacked: "max-w-headline",
  side: "",
};

const subheadingWidth: Record<ReadingHeaderLayout, string> = {
  stacked: "max-w-lede",
  side: "",
};

export function ReadingHeader({ overline, headline, subheading, layout = "stacked", trim }: ReadingHeaderProps) {
  const trimmed =
    trim === "phone" ? "max-sm:text-box-end" : trim === "not-tablet" ? "max-sm:text-box-end side:text-box-end" : trim ? "text-box-end" : undefined;
  return (
    <header className="flex flex-col gap-header">
      <Overline>{overline}</Overline>
      <h1 className={cx(headlineWidth[layout], "text-pretty text-display text-ink", !subheading && trimmed)}>
        {typeof headline === "string" ? dropFinalPeriod(headline) : headline}
      </h1>
      {subheading ? <p className={cx(subheadingWidth[layout], "text-pretty text-lede text-ink-muted", trimmed)}>{subheading}</p> : null}
    </header>
  );
}
