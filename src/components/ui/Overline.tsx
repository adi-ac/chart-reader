// Overline: uppercase Chivo Mono, through the `overline` utility (CSS uppercases it, so
// write the copy in sentence case). Muted above a headline; ink as a section label.
import type { ReactNode } from "react";
import { cx } from "./cx";

export type OverlineProps = {
  as?: "p" | "span" | "h2" | "h3";
  tone?: "muted" | "ink";
  id?: string;
  // "start": its line starts at its capitals (text-box-start), so space above it is what shows.
  trim?: "start";
  children: ReactNode;
};

export function Overline({ as: Tag = "p", tone = "muted", id, trim, children }: OverlineProps) {
  return (
    <Tag id={id} className={cx("overline", tone === "muted" ? "text-ink-muted" : "text-ink", trim === "start" && "text-box-start")}>
      {children}
    </Tag>
  );
}
