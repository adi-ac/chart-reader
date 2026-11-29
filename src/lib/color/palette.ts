// The color system, from Harbor 3 (docs/decisions/color.md). Every token is a tone on a
// fixed hue: lightness by role, chroma as a share of that hue's sRGB ceiling (the same
// share of the P3 ceiling on wide-gamut screens). Dark mode runs each light-mode
// lightness through one remap curve, keeping hue and share. A few tokens are fixed in
// both modes because they sit on the chart image, which doesn't change with the theme.
//
// globals.css is generated from this file: `npm run color:tokens`. The contrast test
// (palette.test.ts) checks every pair below in both modes and that globals.css matches.

import { type RGB, type Tone, apcaLc, fromHex, over, tone, wcagRatio } from "./oklch";

export type Mode = "light" | "dark";

// Ramps: one fixed hue each, with chroma as a share of that hue's ceiling.
export const ramps = {
  neutral: { H: 90, share: 0 }, // #FCFCFC page, near-black ink: no hue
  sky: { H: 249, share: 0.95 }, // actions, links, focus, the open question
  mint: { H: 155, share: 0.8 }, // Confirmed
  butter: { H: 90, share: 0.9 }, // Unconfirmed, in both modes (98, then 95, until 2026-11-20: warmer)
  pink: { H: 344, share: 0.8 }, // Unreadable
  // Mark pastels: only on an active mark pair, each 30°+ from every status hue.
  aqua: { H: 200, share: 0.55 },
  lavender: { H: 292, share: 0.95 },
  apricot: { H: 60, share: 0.95 },
  coral: { H: 30, share: 0.85 },
  // Errors (Adi, 2026-11-26): a red, 41° from Unreadable's pink and 65° from Unconfirmed's butter,
  // so it can't read as a status. Only the error token uses it.
  red: { H: 25, share: 0.9 },
} as const;
type Ramp = keyof typeof ramps;

// Status fills are washes: this fraction of the hue's share.
const TINT = 0.8;

// One lightness remap for dark mode: light-mode L in, dark-mode L out. Monotone and
// steeper in the text range than a straight mirror, because light text on a dark ground
// needs a bigger lightness gap than dark text on light to score the same APCA Lc.
export const REMAP: [number, number][] = [
  [1, 0.17],
  [0.985, 0.185],
  [0.97, 0.2],
  [0.95, 0.235],
  [0.93, 0.255],
  [0.9, 0.3],
  [0.85, 0.35],
  [0.6, 0.72],
  [0.5, 0.8],
  [0.45, 0.83],
  [0.3, 0.9],
  [0.2, 0.95],
  [0, 1],
];

export function remap(L: number) {
  for (let i = 0; i < REMAP.length - 1; i++) {
    const [x0, y0] = REMAP[i];
    const [x1, y1] = REMAP[i + 1];
    if (L <= x0 && L >= x1) return y0 + ((L - x0) * (y1 - y0)) / (x1 - x0);
  }
  return L;
}

// #181818: the mark numeral and the active mark edge.
const MARK_INK_L = fromHex("#181818").L;
// Ink's light-mode lightness: text, and (at 60%) a mark's resting edge.
const INK_L = 0.21;
// A mark's resting edge: ink at this alpha. Chosen 2026-11-17 from the /test-screen review
// (docs/decisions/color.md): 4.64:1 on the chart's white, 3.83:1 from the active edge.
const MARK_EDGE_ALPHA = 0.6;
// The chart image's edge: #181818 at this alpha, drawn inside the image. Chosen 2026-11-18
// from the /test-screen review (docs/decisions/surfaces.md): 1.28:1 on the chart's white.
const CHART_EDGE_ALPHA = 0.12;
// The page: L 0.99, #FCFCFC (2026-11-20, /proto/page-butter; it was 0.985, #FAFAFA, then
// 0.993, #FDFDFD, the same day). Light mode only: dark mode keeps the page the remap gave
// 0.985, pinned below.
const PAGE_L = 0.99;
const pageDark = { L: remap(0.985) };
// In dark mode floating pills sit below the page (L 0.12 against 0.185), so the sky-wash
// selected button reads against them; their edge ring carries them against the page.
// Chosen 2026-11-17 (option B, docs/decisions/color.md).
const SURFACE_DARK_L = 0.12;
// The pill's 1px ring in dark mode: white at this alpha, 1.30:1 against the page; the test
// holds it at 1.2:1 or more. 10% since 2026-11-20 (16%, then 12% earlier that day), a quieter
// ring (docs/decisions/surfaces.md).
const PILL_EDGE_DARK = { L: 1, alpha: 0.1 };
// The stripes inside the list marker of a limit with no chart mark: ink at 9% on the white
// marker, and dark mode's ink (light) at 21% on the dark one (15% until 2026-11-20, raised on
// /proto/dark-tweaks so the stripes show more in dark mode). Chosen 2026-11-19 on
// /proto/offchart (docs/decisions/color.md).
const STRIPE_ALPHA = { light: 0.09, dark: 0.21 };
// The spotlight question (2026-11-22, /proto/spotlight then /proto/questions,
// docs/decisions/reading.md). Everything drawn on the chart image is fixed in both modes:
// - the ring: the light-mode focus sky, L 0.5 (dark mode's focus sky, 0.8, would be 1.9:1 on
//   the chart's white);
// - the wash over the rest of the chart: white at 60%;
// - the chart's edge, drawn over the wash: #181818 at 10% (Adi picked it from 6-16%; under the
//   wash the image's own 12% edge fell to 1.07:1 on the page).
const SPOTLIGHT_L = 0.5;
const SPOTLIGHT_WASH_ALPHA = 0.6;
const CHART_EDGE_WASHED_ALPHA = 0.1;
// A disabled control with no fill (a text button, an icon button): fainter than on-disabled,
// which sits too close to ink-muted (0.52, 0.784), the color those controls have when
// enabled, so a disabled Back arrow read as clickable (2026-11-22, /proto/questions,
// docs/decisions/color.md). Filled controls keep on-disabled: their gray fill already says
// "disabled".
const ON_DISABLED_QUIET = { light: 0.8, dark: 0.42 };

type Spec = {
  ramp: Ramp;
  L: number; // light-mode lightness
  k?: number; // share multiplier (TINT for washes)
  alpha?: number;
  fixed?: boolean; // same value in both modes (sits on the chart image)
  dark?: { ramp?: Ramp; L: number; alpha?: number; k?: number }; // an explicit dark value instead of the remap
  note: string;
};

const surfaceDark = { L: SURFACE_DARK_L };

// The washes' lightness in light mode: primary and the four status chips at rest, and the
// primary hover. Chosen 2026-11-19 on /proto/fills (docs/decisions/color.md): the rest
// went from 0.93 to 0.94 and the hover from 0.90 to 0.915; pressed stays at 0.87. Light mode
// only: dark mode keeps the values the remap gave the old lightness, pinned here.
const WASH_L = 0.94;
const WASH_HOVER_L = 0.915;
const washDark = { L: remap(0.93) };
// Confirmed and Unconfirmed fills: half their hue's share in light mode, not the washes' 0.8,
// because at 0.8 they read too intense beside the Waiting chip, whose sky ceiling is far lower
// near white. Chosen 2026-11-19 on /proto/chips (docs/decisions/color.md). Light mode only:
// dark mode keeps the washes' share, pinned here.
const CHIP_FILL_K = 0.5;
const chipFillDark = { ...washDark, k: TINT };
// Confirmed's and Unconfirmed's icons: L 0.475 in light mode, not 0.45, because at 0.45 they
// read darker than the Waiting icon (a solid disc and a half-filled one against Waiting's
// thin outline). Chosen 2026-11-19 on /proto/icons (docs/decisions/color.md). Light mode
// only: dark mode keeps the value the remap gave 0.45, pinned here.
const CHIP_ICON_L = 0.475;
// Unconfirmed's icon sits a little darker, at L 0.45 (2026-11-20, /proto/light-tweaks);
// Confirmed's stays at 0.475. Its dark value is chipIconDark, the remap of 0.45, as before.
const UNCONFIRMED_ICON_L = 0.45;
const chipIconDark = { L: remap(0.45) };
// Unconfirmed's dark fill sits at L 0.27 rather than the washes' 0.255, so it reads as clearly
// as Waiting's (2026-11-20, /proto/dark-chips, docs/decisions/color.md).
const UNCONFIRMED_DARK_L = 0.27;
// Unconfirmed's fill in light mode: L 0.944 at 0.65 of butter's share, hue 90, chroma 0.041.
// L 0.944 came from the opacity picker (the fill at 90% on the page, shipped opaque); hue 90
// and the share from /proto/page-butter, a warmer, slightly richer yellow (2026-11-20,
// docs/decisions/color.md).
const UNCONFIRMED_L = 0.944;
const UNCONFIRMED_K = 0.65;

// Dark mode's active mark pair (Adi's pick, "Tinted edge", 2026-11-26, docs/decisions/color.md).
// Light mode keeps the light pastels with the #181818 numeral and edge. In dark mode each pastel
// keeps its hue at L 0.36 (0.38 at the top, 0.34 at the bottom: the same
// ±MARK_GRADIENT gradient, below), with a light numeral (mark-ink-active, 0.946) and an edge in
// the pair's own hue at L 0.82 (mark-pair-N-edge). Chroma is capped at 0.08: at this lightness the ramps' full share
// runs to 0.19 (lavender), loud next to the light pastels at about 0.05; aqua's low share (0.55)
// would leave it nearly gray, so its k runs over 1 to reach the cap. One k for all three stops,
// set at the flat lightness, so the gradient keeps one hue and share.
const MARK_ACTIVE_DARK_L = 0.36;
const MARK_ACTIVE_DARK_C = 0.08;
const MARK_EDGE_DARK_L = 0.82;
const markDarkK = (ramp: Ramp) =>
  Math.round(Math.min(1 / ramps[ramp].share, MARK_ACTIVE_DARK_C / tone(MARK_ACTIVE_DARK_L, ramps[ramp].H, ramps[ramp].share).C) * 1000) / 1000;
const pastel = (ramp: Ramp, L: number, note: string): Spec => ({ ramp, L, dark: { L: MARK_ACTIVE_DARK_L, k: markDarkK(ramp) }, note });
const pairEdge = (ramp: Ramp, n: number): Spec => ({
  ramp: "neutral",
  L: MARK_INK_L,
  dark: { ramp, L: MARK_EDGE_DARK_L },
  note: `active mark edge, pair ${n}: #181818 in light, ${ramp} at L ${MARK_EDGE_DARK_L} in dark`,
});

// The active mark pastels are a top-to-bottom gradient: L + this at the top, L - this at the
// bottom, around the flat pastel, same hue and share (2026-11-20, /proto/mark-gradient).
const MARK_GRADIENT = 0.02;
const stop = (ramp: Ramp, L: number, end: "top" | "bottom", name: string): Spec => {
  const d = end === "top" ? MARK_GRADIENT : -MARK_GRADIENT;
  const round = (x: number) => Math.round(x * 1000) / 1000;
  return {
    ramp,
    L: round(L + d),
    // The dark pastel's stops (MARK_ACTIVE_DARK_L, above), with its k.
    dark: { L: round(MARK_ACTIVE_DARK_L + d), k: markDarkK(ramp) },
    note: `active mark pair gradient, ${end}: ${name} at L ${end === "top" ? "+" : "-"}${MARK_GRADIENT}`,
  };
};
// CANDIDATES (2026-11-30), remove the ones Adi doesn't pick: light mode's "Tinted edge", the
// mirror of dark's, for /proto/paste's panel ("Marks, light mode"). Dark mode is unchanged: every
// candidate's dark value is today's dark value. Light mode:
// - the edge in the pair's own hue at L 0.45, the status icons' lightness: dark's edge sits 0.46
//   above its fill (0.82 over 0.36), so the mirror sits about that far below the light pastel
//   (0.9 - 0.46 = 0.44), at dark's edge's chroma (below).
// - near-flat stops: the flat pastel's L ±0.02 as dark's are, holding the flat pastel's chroma
//   (one chroma for all three stops, as dark holds one k), so it changes only in lightness.
//   Today's light stops also move chroma (aqua 0.048 at the top to 0.076 at the bottom), which
//   is most of why the light gradient shows and dark's doesn't.
const MARK_TINT_EDGE_L = 0.45;
// Each edge takes its dark edge's chroma (0.076 aqua to 0.117 apricot), capped at what the hue
// reaches at L 0.45 (aqua 0.076, apricot 0.105): at full share lavender ran to 0.238 and aqua
// to 0.042, one loud and one nearly gray.
const tintEdgeK = (ramp: Ramp) => {
  const { H, share } = ramps[ramp];
  return Math.round(Math.min(1 / share, tone(MARK_EDGE_DARK_L, H, share).C / tone(MARK_TINT_EDGE_L, H, share).C) * 1000) / 1000;
};
const tintEdge = (ramp: Ramp, n: number): Spec => ({
  ramp,
  L: MARK_TINT_EDGE_L,
  k: tintEdgeK(ramp),
  dark: { ramp, L: MARK_EDGE_DARK_L, k: 1 },
  note: `CANDIDATE: active mark edge, pair ${n}, light "Tinted edge": ${ramp} at L ${MARK_TINT_EDGE_L}; dark as mark-pair-${n}-edge`,
});
const tintStop = (ramp: Ramp, L: number, end: "top" | "bottom", n: number): Spec => {
  const d = end === "top" ? MARK_GRADIENT : -MARK_GRADIENT;
  const round = (x: number) => Math.round(x * 1000) / 1000;
  const { H, share } = ramps[ramp];
  const C = tone(L, H, share).C;
  const k = Math.round(Math.min(1 / share, C / tone(round(L + d), H, share).C) * 1000) / 1000;
  return {
    ramp,
    L: round(L + d),
    k,
    dark: { L: round(MARK_ACTIVE_DARK_L + d), k: markDarkK(ramp) },
    note: `CANDIDATE: near-flat mark pair ${n}, ${end}: ${ramp} at L ${end === "top" ? "+" : "-"}${MARK_GRADIENT}, the flat pastel's chroma; dark as mark-pair-${n}-${end}`,
  };
};
// CANDIDATES (2026-11-30), remove unless Adi picks "Tinted" on the panel's "Mark number": an
// active mark's numeral in its pair's tinted-edge color, in both modes. Light: the tint edge's
// L 0.45 and chroma; dark: today's edge, the pair's hue at L 0.82. Its own token, so one pair's
// number can move without its edge. In dark, coral, lavender and apricot sit 0.01 lighter than
// their edge, at L 0.83: at 0.82 the numeral reached 4.5:1 on the pastel's lighter top stop
// (5.7:1) but not Lc 60 (59.2 to 59.7), the text rule; 0.825 just passed, 0.83 clears it.
const tintNumber = (ramp: Ramp, n: number, darkL = MARK_EDGE_DARK_L): Spec => ({
  ramp,
  L: MARK_TINT_EDGE_L,
  k: tintEdgeK(ramp),
  dark: { ramp, L: darkL, k: 1 },
  note: `CANDIDATE: active mark numeral, pair ${n}, "Tinted": as mark-pair-${n}-tint-edge in light; ${ramp} at L ${darkL} in dark`,
});
const washHoverDark = { L: remap(0.9) };
// The error red's light-mode lightness; dark mode takes it through the remap.
const ERROR_L = 0.5;

// Role tokens. Names become Tailwind utilities: bg-page, text-ink, border-line …
export const tokens: Record<string, Spec> = {
  page: { ramp: "neutral", L: PAGE_L, dark: pageDark, note: "page background (#FCFCFC)" },
  surface: { ramp: "neutral", L: 1, dark: surfaceDark, note: "raised surface: floating pills (grouped controls, such as the theme switch)" },
  ink: { ramp: "neutral", L: INK_L, note: "text" },
  // A source logo's darker part in the paste screen's credit row: Our World in Data's bar, under
  // its box in ink-muted (proposed 2026-11-25, docs/decisions/color.md). A small step darker
  // than ink-muted in both modes, 1.35:1 against it: L 0.45 in light, 0.70 in dark (the remap
  // would make it lighter than the box there, so dark is set by hand).
  // The EIA logo in the paste screen's credit row (Adi's call, 2026-11-25, docs/decisions/color.md).
  // It draws in solid strokes, so in ink-muted it looked darker than Our World in Data's box, whose
  // cut-out lettering lightens it. A little softer than ink-muted in both modes: L 0.565 in light
  // (4.43:1 on the page), 0.754 in dark (8.50:1; the remap would give 0.748, so dark is set by hand).
  "logo-soft": { ramp: "neutral", L: 0.565, dark: { L: 0.754 }, note: "the EIA logo in the credit row, a little softer than ink-muted" },
  "logo-shade": { ramp: "neutral", L: 0.45, dark: { L: 0.7 }, note: "the darker part of a source logo in the credit row (Our World in Data's bar), a step under ink-muted" },
  // Our World in Data's box in the credit row (Adi, 2026-11-27, docs/decisions/color.md): the
  // layer its lettering is knocked out of, marginally less light than ink-muted (0.784) in dark
  // mode, at EIA's dark value, 0.754. Light keeps ink-muted's 0.52, so light mode doesn't change
  // (logo-soft has 0.754 in dark too, but 0.565 in light, so it isn't reused).
  "logo-box": { ramp: "neutral", L: 0.52, dark: { L: 0.754 }, note: "Our World in Data's box in the credit row: ink-muted in light, EIA's 0.754 in dark" },
  "ink-muted": { ramp: "neutral", L: 0.52, note: "secondary text: the subheading and overline" },
  // Body text has no room for a third gray: under the dark-mode curve anything lighter
  // than ink-muted falls under Lc 60 on the pill surface. So ink-subtle is for large text
  // (18px+, or 14px+ bold) and hints only, held to the large-text floor.
  "ink-subtle": { ramp: "neutral", L: 0.62, note: "large text and hints only, never body text" },
  line: { ramp: "neutral", L: 0.9, note: "hairline divider (decorative)" },
  link: { ramp: "sky", L: 0.5, note: "link text" },
  "link-hover": { ramp: "sky", L: 0.44, note: "link text, hovered" },
  focus: { ramp: "sky", L: 0.5, note: "focus ring" },
  // Black at 5% in light mode (6% until 2026-11-18): 1.12:1 against the page. Dark mode is
  // white at 10% (1.30:1), above the 1.2:1 floor the test holds (2026-11-20; it was 16%, held
  // to 1.5:1; docs/decisions/surfaces.md).
  "nav-edge": { ramp: "neutral", L: 0, alpha: 0.05, dark: PILL_EDGE_DARK, note: "a floating pill's 1px ring, its only edge" },
  "control-edge": { ramp: "neutral", L: 0.62, note: "an input's edge: 3:1, so the field reads as a field" },
  disabled: { ramp: "neutral", L: 0.93, note: "disabled control fill" },
  "on-disabled": { ramp: "neutral", L: 0.62, note: "disabled control label (exempt from contrast)" },
  "on-disabled-quiet": {
    ramp: "neutral",
    L: ON_DISABLED_QUIET.light,
    dark: { L: ON_DISABLED_QUIET.dark },
    note: "disabled control with no fill: a text button, an icon button (exempt from contrast)",
  },
  highlight: { ramp: "neutral", L: 0.965, note: "the band behind a note while its mark pair is active" },
  // Quiet controls (text buttons, unselected icon buttons) take these fills on hover and
  // press. Translucent, so one value reads on the page and on a floating pill alike.
  "fill-hover": { ramp: "neutral", L: 0, alpha: 0.06, dark: { L: 1, alpha: 0.1 }, note: "a quiet control, hovered" },
  "fill-pressed": { ramp: "neutral", L: 0, alpha: 0.1, dark: { L: 1, alpha: 0.16 }, note: "a quiet control, pressed" },

  // The primary button's (2026-11-29: was secondary, renamed when the old deep-sky primary, which
  // nothing in the app used, was removed; the values are unchanged).
  primary: { ramp: "sky", L: WASH_L, k: TINT, dark: washDark, note: "primary button fill (pale blue)" },
  "primary-hover": { ramp: "sky", L: WASH_HOVER_L, k: TINT, dark: washHoverDark, note: "primary button, hovered" },
  "primary-active": { ramp: "sky", L: 0.87, k: TINT, note: "primary button, pressed" },
  "on-primary": { ramp: "sky", L: 0.45, note: "primary button label" },

  confirmed: { ramp: "mint", L: WASH_L, k: CHIP_FILL_K, dark: chipFillDark, note: "Confirmed: chip fill" },
  // Each status icon: its status's hue at full share, L 0.45 (remapped in dark mode).
  // Confirmed's is at L 0.475 in light mode (CHIP_ICON_L, 2026-11-19); Unconfirmed's at 0.45
  // (UNCONFIRMED_ICON_L, 2026-11-20).
  // Confirmed's is a solid circle; the check on it takes the chip fill's color.
  "on-confirmed": { ramp: "neutral", L: 0.21, note: "Confirmed: chip text" },
  "confirmed-icon": { ramp: "mint", L: CHIP_ICON_L, dark: chipIconDark, note: "Confirmed: the solid check circle" },
  unconfirmed: {
    ramp: "butter",
    L: UNCONFIRMED_L,
    k: UNCONFIRMED_K,
    dark: { L: UNCONFIRMED_DARK_L, k: TINT },
    note: "Unconfirmed: chip fill",
  },
  "on-unconfirmed": { ramp: "neutral", L: 0.21, note: "Unconfirmed: chip text" },
  "unconfirmed-icon": { ramp: "butter", L: UNCONFIRMED_ICON_L, dark: chipIconDark, note: "Unconfirmed: icon" },
  unreadable: { ramp: "pink", L: WASH_L, k: TINT, dark: washDark, note: "Unreadable: chip fill" },
  "on-unreadable": { ramp: "neutral", L: 0.21, note: "Unreadable: chip text" },
  "unreadable-icon": { ramp: "pink", L: 0.45, note: "Unreadable: icon" },
  question: { ramp: "sky", L: WASH_L, k: TINT, dark: washDark, note: "Open question: chip fill" },
  "on-question": { ramp: "neutral", L: 0.21, note: "Open question: chip text" },
  "question-icon": { ramp: "sky", L: 0.45, note: "Open question: icon" },
  // An error's text and icon (Adi, 2026-11-26, docs/decisions/color.md): the drop box's rejection.
  // Body-text contrast on the page and on the drop box's drag fill (primary), in both modes.
  error: { ramp: "red", L: ERROR_L, note: "an error's text and icon: red, the drop box's rejection" },

  // Marks on the chart keep one value in both modes; list markers follow the floating pills.
  mark: { ramp: "neutral", L: 1, fixed: true, note: "mark fill at rest (white)" },
  "mark-edge": { ramp: "neutral", L: INK_L, alpha: MARK_EDGE_ALPHA, fixed: true, note: "chart mark edge at rest: ink at 60%" },
  "mark-ink": { ramp: "neutral", L: MARK_INK_L, fixed: true, note: "mark numeral (#181818)" },
  // The chart's own edge sits on the chart image too, so it's fixed like the marks.
  "chart-edge": { ramp: "neutral", L: MARK_INK_L, alpha: CHART_EDGE_ALPHA, fixed: true, note: "the chart image's 1px edge, inside it: #181818 at 12%" },

  // The spotlight question's ring, wash and edge (SPOTLIGHT_L above).
  spotlight: { ramp: "sky", L: SPOTLIGHT_L, fixed: true, note: "the spotlight's ring on the chart: sky, the same in both modes" },
  "spotlight-wash": { ramp: "neutral", L: 1, alpha: SPOTLIGHT_WASH_ALPHA, fixed: true, note: "the wash over the chart around the spotlight: white at 60%" },
  "chart-edge-washed": {
    ramp: "neutral",
    L: MARK_INK_L,
    alpha: CHART_EDGE_WASHED_ALPHA,
    fixed: true,
    note: "the chart's edge drawn over the spotlight's wash: #181818 at 10%",
  },
  "mark-edge-active": {
    ramp: "neutral",
    L: MARK_INK_L,
    fixed: true,
    note: "a range outline's edge when its pair is active (#181818); light on a dark chart (dark-chart)",
  },
  // The pastels in the order pairs take them (pastelFor). Apricot and coral, the closest
  // pair at 30° apart, are never neighbors (decisions/color.md, 2026-11-18).
  "mark-pair-1": pastel("aqua", 0.91, "active mark pair: aqua 200°"),
  "mark-pair-2": pastel("coral", 0.9, "active mark pair: coral 30°"),
  "mark-pair-3": pastel("lavender", 0.9, "active mark pair: lavender 292°"),
  "mark-pair-4": pastel("apricot", 0.91, "active mark pair: apricot 60°"),
  // Each pastel's gradient stops, for the layer Mark fades in over the flat pastel.
  "mark-pair-1-top": stop("aqua", 0.91, "top", "aqua"),
  "mark-pair-1-bottom": stop("aqua", 0.91, "bottom", "aqua"),
  "mark-pair-2-top": stop("coral", 0.9, "top", "coral"),
  "mark-pair-2-bottom": stop("coral", 0.9, "bottom", "coral"),
  "mark-pair-3-top": stop("lavender", 0.9, "top", "lavender"),
  "mark-pair-3-bottom": stop("lavender", 0.9, "bottom", "lavender"),
  "mark-pair-4-top": stop("apricot", 0.91, "top", "apricot"),
  "mark-pair-4-bottom": stop("apricot", 0.91, "bottom", "apricot"),
  // The active pair's numeral and edge: #181818 in light; in dark a light numeral and an edge in
  // the pair's own hue (MARK_ACTIVE_DARK_L above).
  "mark-ink-active": { ramp: "neutral", L: MARK_INK_L, note: "mark numeral when active: #181818 in light, light in dark" },
  "mark-pair-1-edge": pairEdge("aqua", 1),
  "mark-pair-2-edge": pairEdge("coral", 2),
  "mark-pair-3-edge": pairEdge("lavender", 3),
  "mark-pair-4-edge": pairEdge("apricot", 4),
  // CANDIDATES (2026-11-30): light mode's "Tinted edge" (above). Remove once Adi picks.
  "mark-pair-1-tint-edge": tintEdge("aqua", 1),
  "mark-pair-2-tint-edge": tintEdge("coral", 2),
  "mark-pair-3-tint-edge": tintEdge("lavender", 3),
  "mark-pair-4-tint-edge": tintEdge("apricot", 4),
  "mark-pair-1-tint-top": tintStop("aqua", 0.91, "top", 1),
  "mark-pair-1-tint-bottom": tintStop("aqua", 0.91, "bottom", 1),
  "mark-pair-2-tint-top": tintStop("coral", 0.9, "top", 2),
  "mark-pair-2-tint-bottom": tintStop("coral", 0.9, "bottom", 2),
  "mark-pair-3-tint-top": tintStop("lavender", 0.9, "top", 3),
  "mark-pair-3-tint-bottom": tintStop("lavender", 0.9, "bottom", 3),
  "mark-pair-4-tint-top": tintStop("apricot", 0.91, "top", 4),
  "mark-pair-4-tint-bottom": tintStop("apricot", 0.91, "bottom", 4),
  "mark-pair-1-number": tintNumber("aqua", 1),
  "mark-pair-2-number": tintNumber("coral", 2, 0.83),
  "mark-pair-3-number": tintNumber("lavender", 3, 0.83),
  "mark-pair-4-number": tintNumber("apricot", 4, 0.83),
  "mark-list": { ramp: "neutral", L: 1, dark: surfaceDark, note: "list marker fill at rest (follows the floating pills)" },
  "mark-list-ink": { ramp: "neutral", L: MARK_INK_L, note: "list marker numeral at rest" },
  "mark-list-edge": { ramp: "neutral", L: INK_L, alpha: MARK_EDGE_ALPHA, note: "list marker edge at rest: ink at 60%, following the theme" },
  "mark-stripe": {
    ramp: "neutral",
    L: INK_L,
    alpha: STRIPE_ALPHA.light,
    dark: { L: remap(INK_L), alpha: STRIPE_ALPHA.dark },
    note: "stripes in the list marker of a limit with no chart mark: ink at 9%, light ink at 21% in dark mode",
  },
};

export function value(name: string, mode: Mode): Tone {
  const s = tokens[name];
  if (!s) throw new Error(`Unknown color token: ${name}`);
  const r = ramps[s.ramp];
  const share = r.share * (s.k ?? 1);
  if (mode === "light" || s.fixed) return tone(s.L, r.H, share, s.alpha);
  if (s.dark) {
    const dr = ramps[s.dark.ramp ?? s.ramp];
    return tone(s.dark.L, dr.H, dr.share * (s.dark.k ?? s.k ?? 1), s.dark.alpha ?? s.alpha);
  }
  return tone(remap(s.L), r.H, share, s.alpha);
}

// ---- Contrast pairs ----

export type Kind = "text" | "large" | "ui" | "decorative";
export const NEED = {
  text: { lc: 60, ratio: 4.5 }, // body text
  large: { lc: 45, ratio: 3 }, // 18px+ or 14px+ bold
  ui: { lc: 30, ratio: 3 }, // edges, icons, focus rings
} as const;

// fg, bg, kind, and the modes a pair applies in (both unless listed). Translucent tokens
// are composited over the bg first.
export const pairs: [string, string, Kind, Mode[]?][] = [
  ["ink", "page", "text"],
  ["ink", "surface", "text"],
  ["ink-muted", "page", "text"],
  ["ink-muted", "surface", "text"],
  ["ink-subtle", "page", "large"],
  ["ink-subtle", "surface", "large"],
  ["link", "page", "text"],
  ["link", "surface", "text"],
  ["link-hover", "page", "text"],
  ["link-hover", "surface", "text"],
  ["ink", "highlight", "text"],
  ["ink-muted", "highlight", "text"],
  ["link", "highlight", "text"],
  ["link-hover", "highlight", "text"],
  ["control-edge", "page", "ui"],
  ["control-edge", "surface", "ui"],
  ["ink", "page", "ui"],
  // Text and icons on the quiet-control fills, over the page and over a pill. A bg written
  // "fill@base" is the translucent fill composited over the base.
  ["ink", "fill-hover@page", "text"],
  ["ink", "fill-pressed@page", "text"],
  ["ink", "fill-hover@surface", "text"],
  ["ink", "fill-pressed@surface", "text"],
  ["on-primary", "primary", "text"],
  ["on-primary", "primary-hover", "text"],
  ["on-primary", "primary-active", "text"],
  ["on-confirmed", "confirmed", "text"],
  ["on-unconfirmed", "unconfirmed", "text"],
  ["on-unreadable", "unreadable", "text"],
  ["on-question", "question", "text"],
  ["mark-ink", "mark", "text"],
  ["mark-ink-active", "mark-pair-1", "text"],
  ["mark-ink-active", "mark-pair-2", "text"],
  ["mark-ink-active", "mark-pair-3", "text"],
  ["mark-ink-active", "mark-pair-4", "text"],
  // The gradient's darkest stop under the numeral and the dark edge (2026-11-20).
  ["mark-ink-active", "mark-pair-1-bottom", "text"],
  ["mark-ink-active", "mark-pair-1-top", "text"],
  ["mark-ink-active", "mark-pair-2-bottom", "text"],
  ["mark-ink-active", "mark-pair-2-top", "text"],
  ["mark-ink-active", "mark-pair-3-bottom", "text"],
  ["mark-ink-active", "mark-pair-3-top", "text"],
  ["mark-ink-active", "mark-pair-4-bottom", "text"],
  ["mark-ink-active", "mark-pair-4-top", "text"],
  ["mark-list-ink", "mark-list", "text"],
  // A whole-chart limit's letter where it crosses a stripe: still body-text contrast.
  ["mark-list-ink", "mark-stripe@mark-list", "text"],
  ["focus", "page", "ui"],
  ["focus", "surface", "ui"],
  ["confirmed-icon", "confirmed", "ui"],
  ["confirmed", "confirmed-icon", "ui"], // the check, cut out of the circle in the chip's color
  ["unconfirmed-icon", "unconfirmed", "ui"],
  ["unreadable-icon", "unreadable", "ui"],
  ["question-icon", "question", "ui"],
  // The active pair's edge outlines it against the page (and the chart): #181818 in light, the
  // pair's own hue, light, in dark, where the fill is dark too. On its own fill, at both stops.
  ...[1, 2, 3, 4].flatMap((n): [string, string, Kind, Mode[]?][] => [
    [`mark-pair-${n}-edge`, "page", "ui"],
    [`mark-pair-${n}-edge`, `mark-pair-${n}`, "ui"],
    [`mark-pair-${n}-edge`, `mark-pair-${n}-top`, "ui"],
    [`mark-pair-${n}-edge`, `mark-pair-${n}-bottom`, "ui"],
    // CANDIDATES (2026-11-30): the tinted edge against the flat fill and the near-flat stops it
    // can sit on, against the chart's white and the page; the numeral on the near-flat stops.
    [`mark-pair-${n}-tint-edge`, `mark-pair-${n}`, "ui"],
    [`mark-pair-${n}-tint-edge`, `mark-pair-${n}-tint-top`, "ui"],
    [`mark-pair-${n}-tint-edge`, `mark-pair-${n}-tint-bottom`, "ui"],
    [`mark-pair-${n}-tint-edge`, "mark", "ui", ["light"]],
    [`mark-pair-${n}-tint-edge`, "page", "ui"],
    ["mark-ink-active", `mark-pair-${n}-tint-top`, "text"],
    ["mark-ink-active", `mark-pair-${n}-tint-bottom`, "text"],
    // CANDIDATES (2026-11-30): the tinted numeral on every fill it can sit on: today's pastel
    // and its stops (both modes), and light's near-flat stops.
    [`mark-pair-${n}-number`, `mark-pair-${n}`, "text"],
    [`mark-pair-${n}-number`, `mark-pair-${n}-top`, "text"],
    [`mark-pair-${n}-number`, `mark-pair-${n}-bottom`, "text"],
    [`mark-pair-${n}-number`, `mark-pair-${n}-tint-top`, "text"],
    [`mark-pair-${n}-number`, `mark-pair-${n}-tint-bottom`, "text"],
  ]),
  // A range outline's active edge on the chart's white.
  ["mark-edge-active", "mark", "ui"],
  // A mark's resting edge, ink at 60%: on the chart's white (the mark fill, which chart marks
  // sit on), and a list marker's on the page in either theme.
  ["mark-edge", "mark", "ui"],
  // The spotlight's ring on the chart's white (the wash is white too, so the ring reads the
  // same over it), and a current step's label in the stepper.
  ["spotlight", "mark", "ui"],
  ["on-primary", "page", "text"],
  // An error's text, and its icon, on the page and on the drop box's drag fill (2026-11-26).
  ["error", "page", "text"],
  ["error", "primary", "text"],
  ["error", "page", "ui"],
  ["error", "primary", "ui"],
  ["mark-list-edge", "page", "ui"],
  // A chart mark at rest on a dark chart takes the list marker's colors (dark-chart,
  // 2026-11-26): its edge against its own fill.
  ["mark-list-edge", "mark-list", "ui", ["dark"]],
  // Reported, not required: separation a label, a shape or the shadow already carries.
  ["line", "page", "decorative"],
  // The chart's edge on the chart's white (mark, the white chart marks sit on). Faint by
  // design: it defines the chart against the near-white page; the test holds it there.
  ["chart-edge", "mark", "decorative"],
  // A dark chart's edge (dark-chart, Adi's "Firm", 2026-11-26): line on the chart's own
  // background (surface's dark value), and on the page beside it.
  ["line", "surface", "decorative", ["dark"]],
  ["nav-edge", "page", "decorative"],
  ["primary", "page", "decorative"],
  ["on-disabled", "disabled", "decorative"],
  // A disabled control with no fill: on the page and on a floating pill. Exempt from contrast
  // (WCAG 1.4.3); reported, so the faintness stays a choice.
  ["on-disabled-quiet", "page", "decorative"],
  ["on-disabled-quiet", "surface", "decorative"],
  // The chart's edge over the spotlight's wash, on the chart's white.
  ["chart-edge-washed", "mark", "decorative"],
  ["highlight", "page", "decorative"],
  // The credit row's Our World in Data logo: its bar against its box (2026-11-25; the box is
  // logo-box since 2026-11-27), and its knocked-out lettering (the page) against the box.
  ["logo-shade", "logo-box", "decorative"],
  ["page", "logo-box", "decorative"],
  // The credit row's EIA logo, a graphic on the page (3:1).
  ["logo-soft", "page", "ui"],
  ["fill-hover", "page", "decorative"],
  ["fill-hover", "surface", "decorative"],
  ["fill-pressed", "page", "decorative"],
  ["fill-pressed", "surface", "decorative"],
  // The stripes in a whole-chart limit's marker: texture, not information. The letter and
  // the hidden "Limit C." carry the meaning.
  ["mark-stripe", "mark-list", "decorative"],
  // The Unconfirmed chip's fill against what it sits on: the page, and an active note's band.
  ["unconfirmed", "page", "decorative"],
  ["unconfirmed", "highlight", "decorative"],
];

const rgbOver = (fg: Tone, bg: RGB): RGB => (fg.alpha < 1 ? over(fg.rgb, fg.alpha, bg) : fg.rgb);

export type Result = { fg: string; bg: string; kind: Kind; mode: Mode; lc: number; ratio: number; pass: boolean | null };

export function contrast(mode: Mode): Result[] {
  return pairs.filter(([, , , modes]) => !modes || modes.includes(mode)).map(([fg, bg, kind]) => {
    const [top, base] = bg.split("@");
    const b = base ? rgbOver(value(top, mode), value(base, mode).rgb) : value(bg, mode).rgb;
    const f = rgbOver(value(fg, mode), b);
    const lc = Math.round(apcaLc(f, b) * 10) / 10;
    const ratio = Math.round(wcagRatio(f, b) * 100) / 100;
    const pass = kind === "decorative" ? null : lc >= NEED[kind].lc && ratio >= NEED[kind].ratio;
    return { fg, bg, kind, mode, lc, ratio, pass };
  });
}

// Hue distance from each mark pastel to each status hue (they must stay 30°+ apart).
export const STATUS_HUES: Ramp[] = ["mint", "butter", "pink", "sky"];
export const STATUSES = ["confirmed", "unconfirmed", "unreadable", "question"] as const;
export const PASTELS: Ramp[] = ["aqua", "coral", "lavender", "apricot"];
export function hueGap(a: number, b: number) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// ---- CSS ----

export const BEGIN = "/* BEGIN color tokens: generated by `npm run color:tokens` from src/lib/color/palette.ts. Don't edit by hand. */";
export const END = "/* END color tokens */";

// Dark mode follows the system setting. A data-theme attribute forces a subtree either
// way (data-theme="light" or "dark"), for side-by-side review and a future toggle.
export function css() {
  const names = Object.keys(tokens);
  const indent = (n: number) => " ".repeat(n);
  const decl = (mode: Mode, p3: boolean, only: (n: string) => boolean, pad: number) =>
    names
      .filter(only)
      .map((n) => {
        const t = value(n, mode);
        return `${indent(pad)}--color-${n}: ${p3 ? t.p3 : t.srgb};`;
      })
      .join("\n");
  const all = () => true;
  const wide = (mode: Mode) => (n: string) => value(n, mode).p3 !== value(n, mode).srgb;
  const changesInDark = (n: string) => value(n, "dark").srgb !== value(n, "light").srgb;
  const lightTheme = names.map((n) => `  --color-${n}: ${value(n, "light").srgb}; /* ${tokens[n].note} */`).join("\n");
  return `${BEGIN}
@theme {
  --color-*: initial;
${lightTheme}
}

@layer base {
  :root {
    color-scheme: light dark;
  }
  [data-theme="light"] {
    color-scheme: light;
${decl("light", false, all, 4)}
  }
  [data-theme="dark"] {
    color-scheme: dark;
${decl("dark", false, changesInDark, 4)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
${decl("dark", false, changesInDark, 6)}
    }
  }
  @media (color-gamut: p3) {
    :root,
    [data-theme="light"] {
${decl("light", true, wide("light"), 6)}
    }
    [data-theme="dark"] {
${decl("dark", true, (n) => changesInDark(n) && wide("dark")(n), 6)}
    }
  }
  @media (prefers-color-scheme: dark) and (color-gamut: p3) {
    :root:not([data-theme="light"]) {
${decl("dark", true, (n) => changesInDark(n) && wide("dark")(n), 6)}
    }
  }
}
${END}`;
}
