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
};

export function SectionHeader({ title, count, id, as = "h2" }: SectionHeaderProps) {
  return (
    <header className="hairline flex items-baseline justify-between gap-3 pb-meta">
      <Overline as={as} tone="ink" id={id}>
        {title}
      </Overline>
      {count ? (
        <Overline as="span" tone="muted">
          {count}
        </Overline>
      ) : null}
    </header>
  );
}
