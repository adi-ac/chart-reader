// Small inline icons. They take their color from currentColor (or a token class on the
// parent) and their size from the spacing steps; they're always decorative (aria-hidden),
// so the words beside them carry the meaning.
import type { StatusKind } from "./StatusChip";

const frame = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  "aria-hidden": true,
  focusable: false,
} as const;

export function StatusIcon({ kind }: { kind: StatusKind }) {
  if (kind === "confirmed")
    return (
      <svg {...frame} stroke="none" className="size-3.5 shrink-0">
        <circle cx="8" cy="8" r="7.5" className="fill-confirmed-icon" />
        <path
          d="M4.8 8.3l2.2 2.2 4.2-4.4"
          fill="none"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-confirmed"
        />
      </svg>
    );
  if (kind === "unconfirmed")
    return (
      <svg {...frame} className="size-3.5 shrink-0 text-unconfirmed-icon">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none" />
      </svg>
    );
  if (kind === "unreadable")
    return (
      <svg {...frame} className="size-3.5 shrink-0 text-unreadable-icon">
        <circle cx="8" cy="8" r="6" />
        <path d="M3.8 12.2l8.4-8.4" />
      </svg>
    );
  return (
    <svg {...frame} className="size-3.5 shrink-0 text-question-icon">
      <circle cx="8" cy="8" r="6" />
      <path d="M6.2 6.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4" strokeLinecap="round" />
      <circle cx="8" cy="11.6" r=".4" fill="currentColor" />
    </svg>
  );
}

// A field error's icon. Errors carry no hue (docs/decisions/color.md), so the icon and the
// words do the work.
export function AlertIcon() {
  return (
    <svg {...frame} className="size-3.5 shrink-0">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8v3.6" strokeLinecap="round" />
      <circle cx="8" cy="10.9" r=".4" fill="currentColor" />
    </svg>
  );
}

// Spins only when motion is allowed; with reduced motion it's a still arc.
export function Spinner() {
  return (
    <svg {...frame} className="size-4 shrink-0 animate-spin motion-reduce:animate-none">
      <path d="M14 8a6 6 0 1 1-6-6" strokeLinecap="round" />
    </svg>
  );
}

// The theme icons, drawn like the status icons: the same 16-unit grid, 1.75 stroke and
// round caps, shown at 14px.
// The theme icons are 12px, to sit in the pill's 28px icon buttons (2026-11-17).
export function SystemIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      <rect x="2" y="2.75" width="12" height="8.5" rx="1.5" />
      <path d="M8 11.25v2.5M5.5 13.75h5" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.23 3.23l1.06 1.06M11.71 11.71l1.06 1.06M3.23 12.77l1.06-1.06M11.71 4.29l1.06-1.06" />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      <path d="M13.64 10.05A6 6 0 1 1 5.95 2.36a4.5 4.5 0 0 0 7.69 7.69Z" />
    </svg>
  );
}

// A left arrow, for going back a step: the same 16-unit grid, 1.75 stroke and round caps and
// joins as the other icons, shown at 14px, the size of a button's words.
export function ArrowLeftIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3.5 shrink-0">
      <path d="M13 8H3M7.5 3.5L3 8l4.5 4.5" />
    </svg>
  );
}

// A right arrow, for going forward a step: ArrowLeftIcon mirrored.
export function ArrowRightIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3.5 shrink-0">
      <path d="M3 8h10M8.5 3.5L13 8l-4.5 4.5" />
    </svg>
  );
}

// The view switch's icons (2026-12-02, the Walkthrough prototype), drawn like the theme icons:
// the 16-unit grid, the 1.75 stroke, round caps and joins, shown at 12px in the pill.
//
// Reading: the view switch's Reading icon. Adi turned down the first five (2026-12-02) and picked
// five references, each redrawn here from a description, not traced: on the 16-unit grid with the
// 1.75 stroke and round caps and joins, about as wide and tall as the play triangle (11 units). The
// workbench's "Reading icon" control picks one; "article" is today's.
// - article: a rounded square (rx 1.75) with three left-aligned lines, the last shorter, like
//   Material Symbols' "article" (today's);
// - block: after Apple's text.square.filled, flipped: a filled rounded square at the top right,
//   about 45% of the icon across, two short lines to its left level with its top and bottom, and
//   two full lines under them;
// - block-outline: the same with the square outlined;
// - justify: after Apple's text.justify.left: four lines, three full and the last about 60%;
// - rich: after Apple's richtext.page: a portrait page with an "A" and two short lines at the top
//   and a small picture (a mountain line and a sun) at the bottom, simplified for its size;
// - header: after Apple's text.pad.header: a landscape pad whose top strip is a solid band, with
//   three lines under it, the last shorter;
// - clipboard: after Material Symbols' "content_paste": a clipboard with a rounded clip at the top.
export type ReadingIconVariant = "article" | "block" | "block-outline" | "justify" | "rich" | "header" | "clipboard";
const blockLines = <path d="M3.375 3.375h3M3.375 6.625h3M3.375 9.75h9.25M3.375 12.625h9.25" />;
const readingIcons: Record<ReadingIconVariant, React.ReactNode> = {
  article: (
    <>
      <rect x="2.625" y="2.625" width="10.75" height="10.75" rx="1.75" />
      <path d="M5.5 5.25h5M5.5 8h5M5.5 10.75h3" />
    </>
  ),
  block: (
    <>
      <rect x="9.375" y="3.375" width="3.25" height="3.25" rx=".5" fill="currentColor" />
      {blockLines}
    </>
  ),
  "block-outline": (
    <>
      <rect x="9.375" y="3.375" width="3.25" height="3.25" rx=".5" />
      {blockLines}
    </>
  ),
  justify: <path d="M3 3.5h10M3 6.5h10M3 9.5h10M3 12.5h5.5" />,
  rich: (
    <>
      <rect x="2.875" y="1.875" width="10.25" height="12.25" rx="1.5" />
      <path d="M5.125 7 6.375 4.25 7.625 7M5.625 6h1.5M9.875 4.625h.5M9.875 6.875h.5M5.25 11.875l2-2 1.5 1.5.75-.75 1.25 1.25M10.375 9.25h0" />
    </>
  ),
  header: (
    <>
      <rect x="1.875" y="2.375" width="12.25" height="11.25" rx="1.5" />
      <path d="M1.875 3.875a1.5 1.5 0 0 1 1.5-1.5h9.25a1.5 1.5 0 0 1 1.5 1.5v.75H1.875Z" fill="currentColor" />
      <path d="M4.375 7.25h7.25M4.375 9.5h7.25M4.375 11.75h4.25" />
    </>
  ),
  clipboard: (
    <>
      <path d="M5.75 3.25H4.75a1.5 1.5 0 0 0-1.5 1.5v8a1.5 1.5 0 0 0 1.5 1.5h6.5a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5h-1" />
      <rect x="5.75" y="1.875" width="4.5" height="2.75" rx=".75" />
    </>
  ),
};
export const READING_ICON_VARIANTS = Object.keys(readingIcons) as ReadingIconVariant[];

export function ReadingIcon({ variant = "article" }: { variant?: ReadingIconVariant }) {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      {readingIcons[variant]}
    </svg>
  );
}

// Walkthrough: a play triangle, outlined, its corners rounded by the round joins, set a little
// right of center so it looks centered.
export function PlayIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      <path d="M4.5 3.15v9.7a.75.75 0 0 0 1.15.63l7.6-4.85a.75.75 0 0 0 0-1.26l-7.6-4.85a.75.75 0 0 0-1.15.63Z" />
    </svg>
  );
}
