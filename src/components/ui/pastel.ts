// Which of the four mark pastels a pair takes. A plain module, not a client one, so server
// components (the /components page) can call it as well as Mark, ChartMark and NoteItem.

export type Pastel = 1 | 2 | 3 | 4;

// Nine marks share four pastels, in the order aqua, coral, lavender, apricot. Claims take them
// in order (1 aqua, 2 coral, 3 lavender, 4 apricot, 5 aqua…) and limits start from the third
// (A lavender, B apricot, C aqua, D coral…), so claim 1 and limit A never match. Apricot and
// coral, the closest pair at 30° apart, are never neighbors (docs/decisions/color.md,
// 2026-11-18). Only the active pair is colored, so a shared pastel never shows on two pairs
// at once.
export function pastelFor(id: string): Pastel {
  const n = /^\d+$/.test(id) ? Number(id) - 1 : id.toUpperCase().charCodeAt(0) - 65 + 2;
  return ((n % 4) + 1) as Pastel;
}
