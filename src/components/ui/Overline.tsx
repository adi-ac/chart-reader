// Overline: uppercase Chivo Mono, through the `overline` utility (CSS uppercases it, so
// write the copy in sentence case). Muted above a headline; ink as a section label.
import type { ReactNode } from "react";
import { cx } from "./cx";

export type OverlineProps = {
  as?: "p" | "span" | "h2" | "h3";
  tone?: "muted" | "ink";
  id?: string;
  // "start": its line starts at its capitals (text-box-start), so space above it is what shows.
  // "start": starts at the capitals (text-box-start). "start-not-tablet": the same on phones and
  // from 1024px, untrimmed from 640 to 1023px (the Walkthrough on tablets, 2026-12-03).
  trim?: "start" | "start-not-tablet";
  children: ReactNode;
};

export function Overline({ as: Tag = "p", tone = "muted", id, trim, children }: OverlineProps) {
  return (
    <Tag id={id} className={cx("overline", tone === "muted" ? "text-ink-muted" : "text-ink", trim === "start" && "text-box-start", trim === "start-not-tablet" && "max-sm:text-box-start side:text-box-start")}>
      {children}
    </Tag>
  );
}
