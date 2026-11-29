// Link: an inline text link. It inherits the size of the text around it.
//
//   <Link href="/about">how it reads</Link>
//
// (2026-11-30: the "meta" variant, the small "Not right?" link in a note's meta row, was removed
// with it; it was never wired. docs/decisions/reading.md.)
import { type AnchorHTMLAttributes, forwardRef } from "react";

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "style"> & {
  href: string;
};

const base =
  "rounded-link text-link underline decoration-from-font underline-offset-2 transition-colors duration-150 ease-out motion-reduce:transition-none hover:text-link-hover hover:decoration-2 data-[preview=hover]:text-link-hover data-[preview=hover]:decoration-2";

// Every link rounds its focus ring a little (rounded-link), so it isn't the one square ring on
// the page.
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  return <a ref={ref} className={base} {...props} />;
});
