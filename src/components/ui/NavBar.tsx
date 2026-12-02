// NavBar: the header row at the top of a page. Plain, on the page background: no fill,
// border, shadow or pill. It sits in the content column (max-w-page, the gutter), so the
// wordmark lines up with the column's left edge and its children (the theme switch) with
// the right. It scrolls with the page.
//
//   <NavBar>
//     <ThemeToggle />
//   </NavBar>
//
// The logo slot: `logo` renders nothing when left out, so the wordmark starts at the
// column's edge. A logo goes in a 24px box, 8px before the wordmark, inside the home link.
// The row is 44px tall whatever the slot holds, so adding a logo moves only the wordmark.
//
// On the reading the end of the row holds two pills, the view switch and the theme switch, 8px
// apart (2026-12-02, the Walkthrough prototype): with the wordmark that's 346px. Narrower than
// that (a 320px phone), the row wraps: the pills go to a second 44px row, 8px under the first, at
// its end. Everywhere else, and from 346px, it's the one row it always was.
import type { ReactNode } from "react";

export type NavBarProps = {
  // An icon-sized mark before the wordmark, drawn to fit 24px. Decorative: the link is
  // named by the wordmark.
  logo?: ReactNode;
  // Where the wordmark goes.
  homeHref?: string;
  "aria-label"?: string;
  // The end of the row: the theme switch, and on the reading the view switch before it.
  children?: ReactNode;
};

export function NavBar({ logo, homeHref = "/", "aria-label": label = "Main", children }: NavBarProps) {
  return (
    <header className="mx-auto mt-nav-top flex min-h-nav-height w-full max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-2 px-gutter">
      <nav aria-label={label} className="flex h-nav-height min-w-0 items-center">
        <a href={homeHref} className="inline-flex h-control shrink-0 items-center gap-2 rounded-button font-heading text-wordmark text-ink">
          {logo ? (
            <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
              {logo}
            </span>
          ) : null}
          {/* Trimmed to its capitals, so they center on the theme switch. */}
          <span className="text-box-cap">ChartReader</span>
        </a>
      </nav>
      {/* The end of the row: on the reading, the view switch and the theme switch, 8px apart. */}
      {children ? <div className="ms-auto flex h-nav-height shrink-0 items-center gap-2">{children}</div> : null}
    </header>
  );
}
