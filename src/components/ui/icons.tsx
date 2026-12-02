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
// Reading: an article, a rounded square (rx 1.75) with three lines of text inside it, left-aligned,
// the last one shorter, like Material Symbols' "article" redrawn on this grid (Adi, 2026-12-02;
// it replaced a portrait page, which read narrow beside the play icon, and a redrawn "newsmode"
// before that). Its square is 12.5 units across outside its stroke, a little smaller than the
// grid, so it holds the same optical size as the play triangle.
export function ReadingIcon() {
  return (
    <svg {...frame} strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
      <rect x="2.625" y="2.625" width="10.75" height="10.75" rx="1.75" />
      <path d="M5.5 5.25h5M5.5 8h5M5.5 10.75h3" />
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
