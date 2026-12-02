"use client";
// Button: primary or text, in three sizes, always a full pill. Only primary has a loading
// state. No className or style: the variants and sizes are the API.
// (2026-11-29: primary was "secondary". The old primary, a deep sky fill with a white label, was
// used nowhere in the app and was removed; the pale-blue button everything uses took its name,
// and the loading state with it. docs/decisions/surfaces.md.)
//
//   <Button>Download reading as image</Button>             primary, the pale blue fill
//   <Button variant="text">Skip</Button>
//   <Button loading>Saving…</Button>                       primary only
//   <Button width="full-on-phone">…</Button>               as wide as its parent under 640px
//   <Button size="action">…</Button>                       48px under 640px, 38px from 640px, for the action bar
//   <Button variant="text" size="icon" aria-label="Previous question"><ArrowLeftIcon /></Button>
//                                                          square, the action size's heights, icon only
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
// "icon": square at the action size's heights (48px under 640px, 38px from 640px), holding one
// icon from ./icons and no words, so it needs an aria-label; on a touch screen an invisible
// 44px circle (size-hit) takes the tap where the button is 38px. For a single icon action
// whose icon is a convention, like Back's arrow beside the stepper (2026-11-22,
// docs/decisions/reading.md); anything else gets words.
// "icon-compact" (2026-12-02, the Walkthrough's pager on phones): the icon size at 38px at every
// width (control-action), with the same 44px touch circle, where a row needs the room: the pager's
// Back and Next beside nine claim markers at 390px.
export type ButtonSize = "default" | "action" | "icon" | "icon-compact";

// size="icon" needs an aria-label and one icon as its child; Button throws without the label.
export type ButtonProps = Native & { width?: ButtonWidth; size?: ButtonSize } &
  (
    | { variant?: "primary"; loading?: boolean }
    | { variant: "text"; loading?: never }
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
  icon: cx("size-control-action-phone sm:size-control-action", "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-hit pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:rounded-button"),
  "icon-compact": cx("size-control-action", "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-hit pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:rounded-button"),
};

// Side padding at the default size: 14px, or 10px on text, which widened shifts its
// neighbors (surfaces.md).
const padding: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "px-control-x",
  text: "px-2.5",
};

// Hover and pressed only apply to an enabled button; data-preview forces them on the /system
// page.
const variants = {
  primary:
    "bg-primary text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-active data-[preview=hover]:bg-primary-hover data-[preview=active]:bg-primary-active disabled:bg-disabled disabled:text-on-disabled",
  // The same padding at rest and on hover, so the fill appears without moving anything.
  // Disabled, it has no fill to say so, so its label goes fainter than a filled button's:
  // on-disabled-quiet, not on-disabled (2026-11-22, docs/decisions/color.md).
  text: "bg-transparent text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink data-[preview=hover]:bg-fill-hover data-[preview=hover]:text-ink data-[preview=active]:bg-fill-pressed data-[preview=active]:text-ink disabled:text-on-disabled-quiet",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "default", width = "auto", loading = false, type = "button", onClick, children, ...props },
  ref,
) {
  // An icon has no visible name, so the button must carry one.
  if ((size === "icon" || size === "icon-compact") && !props["aria-label"]) throw new Error(`Button size="${size}" needs an aria-label`);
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
