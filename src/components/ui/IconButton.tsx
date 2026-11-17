"use client";
// IconButton: a square, fully rounded button that shows only an icon. The label is
// required: it is the accessible name and the tooltip shown on hover and keyboard focus.
// Pass `pressed` to make it a toggle: pressed is filled and sets aria-pressed, so the
// state never rests on color alone. No className or style.
//
//   <IconButton icon={<SunIcon />} label="Light theme" pressed={theme === "light"} onClick={…} />
//
// The tooltip opens below the button, lined up with its end edge, so a button at the end
// of a row never pushes past the page. Escape hides it until the pointer or focus leaves.
import { type ButtonHTMLAttributes, type ReactElement, forwardRef, useEffect, useState } from "react";
import { cx } from "./cx";

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "style" | "children" | "title" | "aria-label" | "aria-pressed"
> & {
  // An icon from ./icons: decorative, 14px, colored by currentColor.
  icon: ReactElement;
  label: string;
  pressed?: boolean;
};

const base =
  "inline-flex size-control shrink-0 select-none items-center justify-center rounded-button transition-colors duration-150 ease-out motion-reduce:transition-none enabled:active:scale-98 data-[preview=active]:scale-98 disabled:cursor-not-allowed disabled:text-on-disabled";

const tone = {
  pressed: "bg-secondary text-on-secondary enabled:hover:bg-secondary-hover data-[preview=hover]:bg-secondary-hover",
  rest: "text-ink-muted enabled:hover:text-ink data-[preview=hover]:text-ink",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, pressed, type = "button", onKeyDown, onBlur, ...props },
  ref,
) {
  const [hovered, setHovered] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Escape hides a tooltip opened by hover too, when focus is somewhere else.
  useEffect(() => {
    if (!hovered) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDismissed(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hovered]);

  return (
    <span
      className="group/tip relative inline-flex"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setDismissed(false);
      }}
    >
      <button
        {...props}
        ref={ref}
        type={type}
        aria-label={label}
        aria-pressed={pressed}
        onKeyDown={(e) => {
          if (e.key === "Escape") setDismissed(true);
          onKeyDown?.(e);
        }}
        onBlur={(e) => {
          setDismissed(false);
          onBlur?.(e);
        }}
        className={cx(base, pressed ? tone.pressed : tone.rest)}
      >
        {icon}
      </button>
      {/* A visual copy of the accessible name, so screen readers don't hear it twice. The
          top padding bridges the gap, so the pointer can move onto the tooltip. */}
      <span
        aria-hidden
        className={cx(
          "absolute end-0 top-full z-10 hidden pt-1",
          !dismissed &&
            "group-hover/tip:block group-has-[:focus-visible]/tip:block group-has-[[data-preview=focus]]/tip:block",
        )}
      >
        <span className="block whitespace-nowrap rounded-tag bg-ink px-2 py-1 text-caption text-page">{label}</span>
      </span>
    </span>
  );
});
