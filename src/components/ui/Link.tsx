// Link: an inline text link, or the small "Not right?" link in a note's meta row.
//
//   <Link href="/about">how it reads</Link>                      inline, inherits the size
//   <Link href="#question-2" variant="meta">Not right?</Link>    caption size, 24px+ hit area
import { type AnchorHTMLAttributes, forwardRef } from "react";
import { cx } from "./cx";

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "style"> & {
  href: string;
  variant?: "inline" | "meta";
};

const base =
  "rounded-link text-link underline decoration-from-font underline-offset-2 transition-colors duration-150 ease-out motion-reduce:transition-none hover:text-link-hover hover:decoration-2 data-[preview=hover]:text-link-hover data-[preview=hover]:decoration-2";

// The meta link is 13px text (about 19px tall); an invisible box 4px above and below
// gives it a hit area of at least 24px without moving anything. Every link rounds its focus
// ring a little (rounded-link), so it isn't the one square ring on the page.
const variants = {
  inline: "",
  meta: "relative text-caption after:absolute after:inset-x-0 after:-inset-y-1",
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { variant = "inline", ...props },
  ref,
) {
  return <a ref={ref} className={cx(base, variants[variant])} {...props} />;
});
