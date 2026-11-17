// StatusChip: one of the four states, always with its icon and words, never color alone.
// The status hues are reserved for these (DESIGN.md, docs/design/color.md).
//
//   <StatusChip kind="confirmed">Confirmed: starts at 60</StatusChip>
//   <StatusChip kind="question" />            "Waiting on your answer"
import type { ReactNode } from "react";
import { cx } from "./cx";
import { StatusIcon } from "./icons";

export type StatusKind = "confirmed" | "unconfirmed" | "unreadable" | "question";

export type StatusChipProps = {
  kind: StatusKind;
  // The words. Defaults to the state's name; a specific reason reads better.
  children?: ReactNode;
};

const words: Record<StatusKind, string> = {
  confirmed: "Confirmed",
  unconfirmed: "Unconfirmed",
  unreadable: "Unreadable",
  question: "Waiting on your answer",
};

const tone: Record<StatusKind, string> = {
  confirmed: "bg-confirmed text-on-confirmed",
  unconfirmed: "bg-unconfirmed text-on-unconfirmed",
  unreadable: "bg-unreadable text-on-unreadable",
  question: "bg-question text-on-question",
};

export function StatusChip({ kind, children }: StatusChipProps) {
  return (
    <span
      className={cx(
        // 24px tall on one line; a long reason wraps rather than being cut off, with the same
        // space above and below its lines as a one-line chip has (chip-pad-y).
        "inline-flex min-h-tag max-w-full items-center gap-1.5 rounded-chip chip-pad-y ps-2 pe-2.5 text-label",
        tone[kind],
      )}
    >
      <StatusIcon kind={kind} />
      <span>{children ?? words[kind]}</span>
    </span>
  );
}
