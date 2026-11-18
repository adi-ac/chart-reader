// PROTOTYPE (2026-11-18): measured, not computed, by rendering /test-screen in Chromium at 320
// and 390 with each option, after the fonts load: the subheading's lines, height and size, the
// headline's size, and the chart's top. Rerun if the screen changes. Delete with the rest of
// ./review.

export const WIDTHS = [320, 390];

export const LEDE: Record<string, Record<number, { lines: number; height: number; px: number; headlinePx: number; chartTop: number }>> = {"current":{"320":{"lines":4,"height":115.6,"px":17,"headlinePx":22,"chartTop":402.3},"390":{"lines":3,"height":86.7,"px":17,"headlinePx":22.6,"chartTop":358.7}},"body":{"320":{"lines":4,"height":112,"px":16,"headlinePx":22,"chartTop":398.7},"390":{"lines":3,"height":84,"px":16,"headlinePx":22.6,"chartTop":356}}};
