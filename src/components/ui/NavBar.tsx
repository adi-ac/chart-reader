// NavBar: the floating pill, the one elevated element. Wordmark on the left, actions (as
// children) on the right. Fixed at the top of the window by default; "static" puts it in
// the page flow (the /components review page).
//
//   <NavBar>
//     <Button variant="text">Read another chart</Button>
//     <Button variant="secondary">Copy reading as image</Button>
//   </NavBar>
"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";

export type NavBarProps = {
  position?: "fixed" | "static";
  // Where the wordmark goes.
  homeHref?: string;
  "aria-label"?: string;
  children?: ReactNode;
};

export function NavBar({ position = "fixed", homeHref = "/", "aria-label": label = "Main", children }: NavBarProps) {
  const bar = (
    <nav
      aria-label={label}
      className="flex h-nav-height w-full max-w-nav items-center justify-between gap-2 rounded-nav bg-surface ps-nav-start pe-nav-inset shadow-nav"
    >
      <a href={homeHref} className="inline-flex h-control shrink-0 items-center rounded-button font-heading text-wordmark text-ink">
        ChartReader
      </a>
      {/* On a narrow screen the actions scroll inside the bar instead of widening the page.
          The 4px padding, taken back by the margin, keeps focus rings inside the scroller. */}
      <div
        className="-m-1 flex min-w-0 items-center gap-1 overflow-x-auto p-1"
        // Chrome leaves a half-visible button where it is on focus; bring all of it in.
        onFocus={(e) => e.target.scrollIntoView({ block: "nearest", inline: "nearest" })}
      >
        {children}
      </div>
    </nav>
  );
  // Fixed: centered with the page gutter on either side; the wrapper lets clicks through
  // outside the bar itself.
  return (
    <div
      className={cx(
        "flex justify-center",
        position === "fixed" && "pointer-events-none fixed inset-x-gutter top-nav-top z-10 *:pointer-events-auto",
      )}
    >
      {bar}
    </div>
  );
}
