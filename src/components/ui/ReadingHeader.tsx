// ReadingHeader: the overline, the headline (the page's h1) and the subheading.
//
//   <ReadingHeader
//     layout="side"
//     overline="Dual-axis bar chart · 2019 to early 2026"
//     headline="The ferry carries about 26,500 riders a day…"
//     subheading="The airline fare index has climbed to about 116…"
//   />
//
// layout: "stacked" (default) holds the subheading to the lede's 620px. "side" is for the
// reading's header beside its chart: from 1024px (side:), where it sits in the left of the notes'
// two columns, the subheading is held to 480px (max-w-lede-side), so it ends a little past
// the headline instead of running the column's width (at 1024px the column is 464px, so it
// fills it); below 1024px it's the stacked 620px.
// The type doesn't change. ChartFigure takes the same layout (docs/design/layout.md).
import type { ReactNode } from "react";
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
};

const subheadingWidth: Record<ReadingHeaderLayout, string> = {
  stacked: "max-w-lede",
  side: "max-w-lede side:max-w-lede-side",
};

export function ReadingHeader({ overline, headline, subheading, layout = "stacked" }: ReadingHeaderProps) {
  return (
    <header className="flex flex-col gap-stack">
      <Overline>{overline}</Overline>
      {/* Under 640px the headline wraps pretty, filling each line and keeping a lone word off
          the last; balance, the h1 default, would shorten every line to even them out. From
          640px it balances (decisions/type.md, 2026-11-18). */}
      <h1 className="max-w-headline text-pretty text-display text-ink sm:text-balance">
        {typeof headline === "string" ? dropFinalPeriod(headline) : headline}
      </h1>
      {subheading ? <p className={`${subheadingWidth[layout]} text-pretty text-lede text-ink-muted`}>{subheading}</p> : null}
    </header>
  );
}
