// FloatingPill: the one surface with an edge, for a group of icon buttons that only make
// sense together, such as the theme switch. The surface color, a full pill and a 1px edge
// (nav-edge) with no shadow: nothing on the page is elevated (2026-11-18). 36px tall
// (pill-height) around 28px IconButtons (pill-control) inset 4px (pill-inset), so the corners stay concentric (18 − 4 = 14), with 4px between them.
//
//   <FloatingPill role="group" aria-label="Theme">…IconButtons…</FloatingPill>
//
// No className or style. (The nav bar's "bar" layout was removed on 2026-11-17, when the
// nav became a plain header row.)
import type { HTMLAttributes, ReactNode } from "react";

type Allowed = Pick<
  HTMLAttributes<HTMLElement>,
  "id" | "role" | "aria-label" | "aria-labelledby" | "aria-describedby"
>;

export type FloatingPillProps = Allowed & {
  children: ReactNode;
};

export function FloatingPill({ children, ...props }: FloatingPillProps) {
  return (
    <div
      {...props}
      className="flex h-pill-height shrink-0 items-center gap-1 rounded-nav bg-surface px-pill-inset ring-1 ring-nav-edge"
    >
      {children}
    </div>
  );
}
