// SectionHeader: an overline label, its count on the right, and the hairline under it.
// One of the two places a hairline appears (docs/decisions/surfaces.md).
//
//   <SectionHeader id="shows" title="What it shows" count="4 claims" />
import { Overline } from "./Overline";

export type SectionHeaderProps = {
  title: string;
  count?: string;
  // The heading's id, so the section can point aria-labelledby at it.
  id?: string;
  as?: "h2" | "h3";
  // Starts at the overline's capitals (Overline trim="start"), so the space above the header is
  // the space you see (the Walkthrough, 2026-12-02).
  // "not-tablet": trimmed on phones and from 1024px, not from 640 to 1023px, where the Walkthrough
  // lays its note out as the reading does (2026-12-03).
  trim?: boolean | "not-tablet";
};

export function SectionHeader({ title, count, id, as = "h2", trim }: SectionHeaderProps) {
  return (
    <header className="hairline flex items-baseline justify-between gap-3 pb-meta">
      <Overline as={as} tone="ink" id={id} trim={trim === "not-tablet" ? "start-not-tablet" : trim ? "start" : undefined}>
        {title}
      </Overline>
      {count ? (
        <Overline as="span" tone="muted" trim={trim === "not-tablet" ? "start-not-tablet" : trim ? "start" : undefined}>
          {count}
        </Overline>
      ) : null}
    </header>
  );
}
