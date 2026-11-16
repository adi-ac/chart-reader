// A number in a table column, in the body face: tabular digits so columns
// line up, "." and "," kept at their narrow width, and invisible padding so a
// value with fewer decimal places still aligns on the decimal point. The cell
// itself sets the alignment (text-end).
//
//   <td className="text-end"><TableNumber value="2.7" decimals={2} /></td>

type Props = {
  value: string;
  // Decimal places the column uses; shorter values are padded to match.
  decimals?: number;
};

export function TableNumber({ value, decimals }: Props) {
  const fraction = value.split(".")[1] ?? "";
  const pad = decimals === undefined ? 0 : Math.max(0, decimals - fraction.length);
  return (
    <span className="nums-tabular whitespace-nowrap">
      {value.split(/([.,])/).map((part, i) =>
        part === "." || part === "," ? (
          <span key={i} className="num-sep">
            {part}
          </span>
        ) : (
          part
        ),
      )}
      {pad > 0 ? (
        <span aria-hidden="true" className="invisible select-none">
          {"0".repeat(pad)}
        </span>
      ) : null}
    </span>
  );
}
