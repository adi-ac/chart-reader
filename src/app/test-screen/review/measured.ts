// PROTOTYPE (2026-11-18): measured, not computed, by rendering /test-screen in Chromium at each
// side-by-side breakpoint's own width, with that breakpoint and today's type, after the fonts
// load: the chart's width and the headline's lines for the ferry and median headlines. Rerun if
// the screen changes. Delete with the rest of ./review.

export const SIDE_TABLE: Record<string, { chart: number; ferry: number; median: number }> = {"1024":{"chart":464,"ferry":3,"median":7},"1080":{"chart":492,"ferry":3,"median":6},"1120":{"chart":512,"ferry":3,"median":6},"1160":{"chart":532,"ferry":3,"median":6},"1200":{"chart":552,"ferry":3,"median":6}};
