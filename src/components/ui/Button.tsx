"use client";
// Button: primary, secondary or text, in two sizes, always a full pill. Only primary has a
// loading state. No className or style: the variants and sizes are the API.
//
//   <Button>Copy reading as image</Button>                 primary
//   <Button variant="secondary">Starts at 60</Button>
//   <Button variant="text">Skip</Button>
//   <Button loading>Copying…</Button>                      primary only
//   <Button width="full-on-phone">…</Button>               as wide as its parent under 640px
//   <Button variant="secondary" size="action">…</Button>   48px under 640px, 38px from 640px, for the action bar
import { type ButtonHTMLAttributes, type MouseEvent, forwardRef } from "react";
import { cx } from "./cx";
import { Spinner } from "./icons";

type Native = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style">;

// How wide the button is. "auto" (default) fits its words; "full" fills its parent;
// "full-on-phone" fills it under 640px (sm) and fits its words from there up, for a stack of
// actions on a phone (ActionBar).
export type ButtonWidth = "auto" | "full" | "full-on-phone";

// "default": 32px tall (control), 14px side padding (10px on text). "action": 48px tall under
// 640px (control-action-phone), where the action bar stacks its buttons full width, and 38px
// from 640px (control-action), with 16px side padding on every variant (control-action-x), for
// the action bar at the bottom of a reading. The label is 14px (text-button) at both sizes.
export type ButtonSize = "default" | "action";

export type ButtonProps = Native & { width?: ButtonWidth; size?: ButtonSize } &
  (
    | { variant?: "primary"; loading?: boolean }
    | { variant: "secondary" | "text"; loading?: never }
  );

// The colors and the press scale move together, 150ms ease-out. Under reduced motion
// nothing transitions and the button doesn't scale.
const base =
  // design-lint-allow: a list of properties to transition, not a design value
  "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-button text-button transition-[color,background-color,scale] duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed";

// Width, and the press scale that goes with it. A button that fits its words scales to 0.98
// while pressed. A full-width one doesn't: on a 358px phone row, 0.98 is a 7px jump, and the
// pressed fill already confirms the press (decisions/reading.md).
const press = "motion-safe:enabled:active:scale-98 data-[preview=active]:scale-98";
const widths: Record<ButtonWidth, string> = {
  auto: press,
  full: "w-full",
  "full-on-phone": "max-sm:w-full sm:motion-safe:enabled:active:scale-98 sm:data-[preview=active]:scale-98",
};

// Height and side padding. The default size keeps each variant's own padding (below).
const sizes: Record<ButtonSize, string> = {
  default: "h-control",
  action: "h-control-action-phone sm:h-control-action px-control-action-x",
};

// Side padding at the default size: 14px, or 10px on text, which widened shifts its
// neighbors (surfaces.md).
const padding: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "px-control-x",
  secondary: "px-control-x",
  text: "px-2.5",
};

// Hover and pressed only apply to an enabled button; data-preview forces them on the
// /components review page.
const variants = {
  primary:
    "bg-primary text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-active data-[preview=hover]:bg-primary-hover data-[preview=active]:bg-primary-active disabled:bg-disabled disabled:text-on-disabled",
  secondary:
    "bg-secondary text-on-secondary enabled:hover:bg-secondary-hover enabled:active:bg-secondary-active data-[preview=hover]:bg-secondary-hover data-[preview=active]:bg-secondary-active disabled:bg-disabled disabled:text-on-disabled",
  // The same padding at rest and on hover, so the fill appears without moving anything.
  text: "bg-transparent text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink data-[preview=hover]:bg-fill-hover data-[preview=hover]:text-ink data-[preview=active]:bg-fill-pressed data-[preview=active]:text-ink disabled:text-on-disabled",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "default", width = "auto", loading = false, type = "button", onClick, children, ...props },
  ref,
) {
  // A loading button keeps its color and stays focusable, but ignores clicks, so a
  // second press can't send the request twice.
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return (
    <button
      ref={ref}
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      className={cx(base, sizes[size], size === "default" && padding[variant], variants[variant], widths[width], loading && "cursor-progress")}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
});
