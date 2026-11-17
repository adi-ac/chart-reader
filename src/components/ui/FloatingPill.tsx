// FloatingPill: the one elevated surface, for a group of controls that only make sense
// together, such as the theme switch. The surface color, a full pill, a 1px edge and a faint
// shadow (shadow-nav), 44px tall around 32px controls inset 6px, so the corners stay
// concentric (22 − 6 = 16), with 4px between controls.
//
//   <FloatingPill role="group" aria-label="Theme">…IconButtons…</FloatingPill>
//
// No className or style. (The nav bar's "bar" layout was removed on 2026-11-17, when the
// nav became a plain header row.)
import type { HTMLAttributes, ReactNode } from "react";

type Allowed = Pick<
  HTMLAttributes<HTMLElement>,
  "id" | "role" | "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-keyshortcuts"
>;

export type FloatingPillProps = Allowed & {
  children: ReactNode;
};

export function FloatingPill({ children, ...props }: FloatingPillProps) {
  return (
    <div
      {...props}
      className="flex h-nav-height shrink-0 items-center gap-1 rounded-nav bg-surface px-nav-inset shadow-nav"
    >
      {children}
    </div>
  );
}
