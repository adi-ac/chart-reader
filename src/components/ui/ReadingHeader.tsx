// ReadingHeader: the overline, the headline (the page's h1) and the subheading.
//
//   <ReadingHeader
//     overline="Dual-axis bar chart · 2019 to early 2026"
//     headline="U.S. airports handle about 2.4 to 2.7 million passengers a day…"
//     subheading="The airline fare index has climbed to about 116…"
//   />
import type { ReactNode } from "react";
import { Overline } from "./Overline";

export type ReadingHeaderProps = {
  overline: ReactNode;
  headline: ReactNode;
  subheading?: ReactNode;
};

export function ReadingHeader({ overline, headline, subheading }: ReadingHeaderProps) {
  return (
    <header className="flex flex-col gap-stack">
      <Overline>{overline}</Overline>
      <h1 className="max-w-headline text-display text-ink">{headline}</h1>
      {subheading ? <p className="max-w-lede text-pretty text-lede text-ink-muted">{subheading}</p> : null}
    </header>
  );
}
