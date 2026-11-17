// Tag: the kind of a claim or a limit, as an outlined label. An outline, never a fill, so
// a tag can't be read as a state (docs/decisions/color.md). Interpretation is dashed.
//
//   <Tag kind="calculated" />
//   <Tag kind="misleading-axis" />
import { cx } from "./cx";

export type ClaimTagKind = "read-off-chart" | "calculated" | "interpretation";
export type LimitTagKind = "misleading-axis" | "gap-in-data" | "missing-context" | "unchecked-value";
export type TagKind = ClaimTagKind | LimitTagKind;

const words: Record<TagKind, string> = {
  "read-off-chart": "Read off chart",
  calculated: "Calculated",
  interpretation: "Interpretation",
  "misleading-axis": "Misleading axis",
  "gap-in-data": "Gap in data",
  "missing-context": "Missing context",
  "unchecked-value": "Unchecked value",
};

export function Tag({ kind }: { kind: TagKind }) {
  return (
    <span
      className={cx(
        "inline-flex h-tag items-center whitespace-nowrap rounded-tag border border-line px-2.5 text-label text-ink",
        kind === "interpretation" && "border-dashed",
      )}
    >
      {words[kind]}
    </span>
  );
}
