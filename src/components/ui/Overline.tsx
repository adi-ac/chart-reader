// Overline: uppercase Chivo Mono, through the `overline` utility (CSS uppercases it, so
// write the copy in sentence case). Muted above a headline; ink as a section label.
import type { ReactNode } from "react";
import { cx } from "./cx";

export type OverlineProps = {
  as?: "p" | "span" | "h2" | "h3";
  tone?: "muted" | "ink";
  id?: string;
  children: ReactNode;
};

export function Overline({ as: Tag = "p", tone = "muted", id, children }: OverlineProps) {
  return (
    <Tag id={id} className={cx("overline", tone === "muted" ? "text-ink-muted" : "text-ink")}>
      {children}
    </Tag>
  );
}
