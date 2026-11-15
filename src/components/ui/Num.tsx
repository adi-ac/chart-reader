import { splitSeparators } from "@/lib/format/numbers";

type NumProps = {
  /** The number as it should read, already formatted: "33.8%", "1,201", "−0.3". */
  value: string;
  /**
   * prose: a number inside a sentence. Proportional figures, so it sits in the line.
   * column: a number that lines up with others (tables, stacked values, live counters).
   * Tabular digits, with "." and "," at their normal width.
   */
  align: "prose" | "column";
};

export function Num({ value, align }: NumProps) {
  if (align === "prose") return <span className="nums-prose">{value}</span>;
  return (
    <span className="nums-column">
      {splitSeparators(value).map((part, i) =>
        part.separator ? (
          <span key={i} data-num-sep="">
            {part.text}
          </span>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}
