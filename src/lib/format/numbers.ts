export type NumberPart = { text: string; separator: boolean };

/**
 * Splits a formatted number into runs of digits and the "." and "," that
 * separate them, so aligned numbers can keep tabular digits while the
 * separators stay at their normal width (see nums-column in globals.css).
 */
export function splitSeparators(value: string): NumberPart[] {
  const parts: NumberPart[] = [];
  for (const piece of value.split(/([.,])/)) {
    if (piece === "") continue;
    parts.push({ text: piece, separator: piece === "." || piece === "," });
  }
  return parts;
}
