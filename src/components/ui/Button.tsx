"use client";
// Button: primary, secondary or text. One size (the control height), always a full pill.
// Only primary has a loading state. No className or style: the variants are the API.
//
//   <Button>Copy reading as image</Button>                 primary
//   <Button variant="secondary">Starts at 60</Button>
//   <Button variant="text">Skip</Button>
//   <Button loading>Copying…</Button>                      primary only
import { type ButtonHTMLAttributes, type MouseEvent, forwardRef } from "react";
import { cx } from "./cx";
import { Spinner } from "./icons";

type Native = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style">;

export type ButtonProps = Native &
  (
    | { variant?: "primary"; loading?: boolean }
    | { variant: "secondary" | "text"; loading?: never }
  );

const base =
  "relative inline-flex h-control shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-button text-button transition-colors duration-150 ease-out motion-reduce:transition-none enabled:active:scale-98 data-[preview=active]:scale-98 disabled:cursor-not-allowed";

// Hover and pressed only apply to an enabled button; data-preview forces them on the
// /components review page.
const variants = {
  primary:
    "px-control-x bg-primary text-on-primary enabled:hover:bg-primary-hover enabled:active:bg-primary-active data-[preview=hover]:bg-primary-hover data-[preview=active]:bg-primary-active disabled:bg-disabled disabled:text-on-disabled",
  secondary:
    "px-control-x bg-secondary text-on-secondary enabled:hover:bg-secondary-hover enabled:active:bg-secondary-active data-[preview=hover]:bg-secondary-hover data-[preview=active]:bg-secondary-active disabled:bg-disabled disabled:text-on-disabled",
  // The same padding at rest and on hover, so the fill appears without moving anything.
  text: "px-2.5 bg-transparent text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink data-[preview=hover]:bg-fill-hover data-[preview=hover]:text-ink data-[preview=active]:bg-fill-pressed data-[preview=active]:text-ink disabled:text-on-disabled",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", loading = false, type = "button", onClick, children, ...props },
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
      className={cx(base, variants[variant], loading && "cursor-progress")}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
});
