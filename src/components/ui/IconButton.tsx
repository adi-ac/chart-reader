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
};

const base =
  "inline-flex size-pill-control shrink-0 select-none items-center justify-center rounded-button transition-colors duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed focus-visible:outline-offset-(--focus-ring-offset-pill) data-[preview=focus]:outline-offset-(--focus-ring-offset-pill) disabled:text-on-disabled-quiet";

const tone = {
  pressed:
    "bg-secondary text-on-secondary enabled:hover:bg-secondary-hover enabled:active:bg-secondary-active data-[preview=hover]:bg-secondary-hover data-[preview=active]:bg-secondary-active",
  rest: "text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink data-[preview=hover]:bg-fill-hover data-[preview=hover]:text-ink data-[preview=active]:bg-fill-pressed data-[preview=active]:text-ink",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, pressed, type = "button", ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={cx(base, pressed ? tone.pressed : tone.rest)}
    >
      {icon}
    </button>
  );
});
