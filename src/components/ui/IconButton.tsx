"use client";
// IconButton: a 28px round button that shows only an icon, made for a FloatingPill group
// (the pill's control size, pill-control). The label is
// required: it is the accessible name. Pass `pressed` to make it a toggle: pressed is
// filled with the sky wash and sets aria-pressed, so the state never rests on color
// alone. Unpressed, it is quiet: no fill at rest, a neutral fill on hover and a stronger
// one while pressed. It doesn't scale when pressed: at 28px, 0.98 is half a pixel. Its
// focus ring sits flush (--focus-ring-offset-pill), inside the pill's 4px inset. No
// className or style.
//
//   <IconButton icon={<SunIcon />} label="Light theme" pressed={theme === "light"} onClick={…} />
import { type ButtonHTMLAttributes, type ReactElement, forwardRef } from "react";
import { cx } from "./cx";

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "style" | "children" | "title" | "aria-label" | "aria-pressed"
> & {
  // An icon from ./icons: decorative, 12px, colored by currentColor.
  icon: ReactElement;
  label: string;
  pressed?: boolean;
  // From 640px, what it shows (2026-12-02, the view switch, a workbench option): "icon" (default),
  // "icon-label" (the icon, then its label) or "label" (the label alone). The label is text-label,
  // as on status chips and tags, and widens the button, 10px each side; the button stays 28px tall.
  // Under 640px it's always the icon alone.
  show?: "icon" | "icon-label" | "label";
};

const base =
  "inline-flex shrink-0 select-none items-center justify-center rounded-button transition-colors duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed focus-visible:outline-offset-(--focus-ring-offset-pill) data-[preview=focus]:outline-offset-(--focus-ring-offset-pill) disabled:text-on-disabled-quiet";

const tone = {
  pressed:
    "bg-primary text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-active data-[preview=hover]:bg-primary-hover data-[preview=active]:bg-primary-active",
  rest: "text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink data-[preview=hover]:bg-fill-hover data-[preview=hover]:text-ink data-[preview=active]:bg-fill-pressed data-[preview=active]:text-ink",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, pressed, show = "icon", type = "button", ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={cx(base, show === "icon" ? "size-pill-control" : "h-pill-control max-sm:w-pill-control sm:gap-1.5 sm:px-2.5", pressed ? tone.pressed : tone.rest)}
    >
      {show === "label" ? <span className="contents sm:hidden">{icon}</span> : icon}
      {show !== "icon" ? <span className="text-label max-sm:hidden">{label}</span> : null}
    </button>
  );
});
