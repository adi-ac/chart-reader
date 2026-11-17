// FloatingPill: the one elevated surface. The surface color, a full pill, the nav's 1px
// edge and faint shadow (shadow-nav), 44px tall around 32px controls inset 6px, so the
// corners stay concentric (22 − 6 = 16). Only floating pills get elevation: the nav bar
// and grouped controls such as the /components theme switch.
//
//   <FloatingPill layout="group" role="group" aria-label="Theme">…IconButtons…</FloatingPill>
//
// layout "bar": the nav bar, full width up to 545px, with the wordmark's wider start inset
// and its items pushed to either end. layout "group": as wide as its controls, inset
// evenly. No className or style.
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

type Allowed = Pick<
  HTMLAttributes<HTMLElement>,
  "id" | "role" | "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-keyshortcuts"
>;

export type FloatingPillProps = Allowed & {
  as?: "div" | "nav";
  layout: "bar" | "group";
  children: ReactNode;
};

const layouts = {
  bar: "w-full max-w-nav justify-between gap-2 ps-nav-start",
  group: "gap-1 ps-nav-inset",
};

export function FloatingPill({ as: Tag = "div", layout, children, ...props }: FloatingPillProps) {
  return (
    <Tag
      {...props}
      className={cx(
        "flex h-nav-height shrink-0 items-center rounded-nav bg-surface pe-nav-inset shadow-nav",
        layouts[layout],
      )}
    >
      {children}
    </Tag>
  );
}
