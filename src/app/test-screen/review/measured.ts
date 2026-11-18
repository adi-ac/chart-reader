// PROTOTYPE (2026-11-18): measured, not computed. Each combination was rendered on
// /test-screen at 1x in both modes (?theme=), and each number is the strongest contrast any
// pixel of the pill's edge or shadow reaches against the page, within 24px of the pill
// (14px above it). A blurred shadow's peak depends on how it's rasterized, so it's measured.
// Rerun the measurement if a preset changes. Delete with the rest of ./review.

// "edge-shadow": light / dark.
export const MEASURED: Record<string, { light: number; dark: number }> = {
  "6-none": { light: 1.142, dark: 1.609 },
  "6-now": { light: 1.218, dark: 1.609 },
  "6-softer": { light: 1.185, dark: 1.609 },
  "6-lifted": { light: 1.23, dark: 1.609 },
  "5-none": { light: 1.122, dark: 1.449 },
  "5-now": { light: 1.196, dark: 1.449 },
  "5-softer": { light: 1.163, dark: 1.449 },
  "5-lifted": { light: 1.207, dark: 1.449 },
  "4-none": { light: 1.092, dark: 1.349 },
  "4-now": { light: 1.163, dark: 1.349 },
  "4-softer": { light: 1.132, dark: 1.349 },
  "4-lifted": { light: 1.174, dark: 1.349 },
  "3-none": { light: 1.073, dark: 1.228 },
  "3-now": { light: 1.142, dark: 1.228 },
  "3-softer": { light: 1.112, dark: 1.228 },
  "3-lifted": { light: 1.153, dark: 1.228 },
  "none-none": { light: 1.0, dark: 1.0 },
  "none-now": { light: 1.063, dark: 1.0 },
  "none-softer": { light: 1.035, dark: 1.0 },
  "none-lifted": { light: 1.073, dark: 1.0 },
};

// The pill's fill against the page with no edge or shadow: white on L 0.985 in light mode,
// L 0.12 on L 0.185 in dark mode.
export const FILL = { light: 1.044, dark: 1.091 };

// Each shadow drawn in black (not transparent) on the dark page, with no edge.
export const DARK_BLACK_SHADOW: Record<string, number> = {
  now: 1.008,
  softer: 1.008,
  lifted: 1.008,
};
