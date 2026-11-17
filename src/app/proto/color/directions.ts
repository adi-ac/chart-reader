// PROTOTYPE /proto/color — throwaway. Seven color directions for the reading screen
// (Harbor 2 and Harbor 3 are refinements of Harbor).
//
// Each direction is a handful of fixed hues. Every token is tone(L, H, share): chroma is a
// share of that hue's sRGB ceiling at that lightness (and the same share of the P3 ceiling
// for wide-gamut screens). Light mode sets L per role; dark mode runs every L through one
// shared remap curve, keeping hue and share. Marks are the exception: they sit on the chart
// image, which doesn't change with the theme, so they're the same in both modes.

import { type Color, apcaLc, deltaE, fromHex, round1, round2, tone, wcagRatio } from "./color";

export type Mode = "light" | "dark";
export type StatusId = "confirmed" | "unconfirmed" | "unreadable";
export type MarkStyle = "disc-ink" | "disc-paper" | "highlighter" | "halo";
export type StatusStyle = "glyph" | "dot" | "chip" | "rule";

type Hue = { H: number; share: number; label: string };

export type Spec = {
  id: string;
  name: string;
  character: string;
  axis: string;
  cost: string;
  statusNote: string;
  markNote: string;
  neutral: Hue;
  // null: the accent is ink from the neutral ramp, no hue of its own.
  accent: Hue | null;
  status: Record<StatusId, Hue | null>; // null: no hue, glyph and ink only
  statusStyle: StatusStyle;
  L: {
    bg: number;
    raised: number;
    text: number;
    muted: number;
    border: number;
    accent: number;
    status: number;
    tint: number;
  };
  marks: { style: MarkStyle; fill: Hue & { L: number }; ink: number; halo: number };
  // Optional, Harbor only so far:
  tint?: number; // tint share factor, overriding TINT (pastels instead of washes)
  wells?: boolean; // round pastel icon wells in the Checked-with-you list
  solidCheck?: Hue & { L: number }; // Confirmed's icon as a solid circle with a check
  surfaceNote?: string; // radii and borders assumed inside the prototype only
  pastelAsk?: boolean; // the open-question chip uses darker same-hue text, like the status chips
  checkInk?: number; // L of the check on the solid circle (default white); dark for a light circle
  chipInk?: "text"; // chip words in the text color (only the icon takes the hue)
};

// One lightness remap for every direction: light-mode L in, dark-mode L out. Monotone and
// decreasing, steeper in the text range than a straight mirror, because light text on a dark
// ground needs a bigger lightness gap than dark text on light to score the same APCA Lc.
const REMAP: [number, number][] = [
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

export const remapAnchors = REMAP;


export const specs: Spec[] = [
  {
    id: "graphite",
    name: "Graphite",
    character: "Colorless. The chart is the only color on the screen",
    axis: "No hue in the interface: achromatic neutrals, an ink accent, one status hue",
    cost:
      "Links and buttons can't lean on color, so they need underlines and solid fills to read as interactive. With almost nothing else colored, the one amber status shouts. It can feel austere, and unbranded.",
    statusNote:
      "Only Unconfirmed gets a hue (amber), because it's the one state that changes what you say out loud. Confirmed is ink with a check; Unreadable is muted with a struck circle.",
    markNote: "Ink disc, white numeral, white halo. The halo carries it over dark areas, the disc over light ones.",
    neutral: { H: 260, share: 0, label: "achromatic" },
    accent: null,
    status: {
      confirmed: null,
      unconfirmed: { H: 70, share: 0.92, label: "amber 70°" },
      unreadable: null,
    },
    statusStyle: "glyph",
    L: { bg: 0.985, raised: 1, text: 0.2, muted: 0.49, border: 0.9, accent: 0.24, status: 0.5, tint: 0.95 },
    marks: { style: "disc-ink", fill: { H: 260, share: 0, label: "ink", L: 0.2 }, ink: 1, halo: 1 },
  },
  {
    id: "ledger",
    name: "Ledger",
    character: "Warm paper and pen ink. Quiet, a little analog",
    axis: "Warm neutrals, a deep teal-ink accent, statuses as colored text with a dot",
    cost:
      "Warm paper shifts the chart's whites slightly against the page, so a white chart reads as a pasted-in card. Teal sits near a common series hue (tableau's cyan), so it relies on being darker than any series. Three status hues to keep apart.",
    statusNote:
      "Confirmed moss, Unconfirmed ochre, Unreadable brick. Text plus a dot, no fills, so status stays in the text column and never looks like a legend swatch.",
    markNote: "Paper disc, ink numeral, ink ring. Reads like a sticker: quietest on light charts, the ring carries it over light areas, the disc over dark.",
    neutral: { H: 75, share: 0.14, label: "warm 75°" },
    accent: { H: 200, share: 0.72, label: "teal ink 200°" },
    status: {
      confirmed: { H: 140, share: 0.72, label: "moss 140°" },
      unconfirmed: { H: 68, share: 0.9, label: "ochre 68°" },
      unreadable: { H: 30, share: 0.62, label: "brick 30°" },
    },
    statusStyle: "dot",
    L: { bg: 0.972, raised: 0.993, text: 0.23, muted: 0.49, border: 0.88, accent: 0.47, status: 0.49, tint: 0.94 },
    marks: { style: "disc-paper", fill: { H: 75, share: 0.14, label: "paper", L: 0.985 }, ink: 0.2, halo: 0.2 },
  },
  {
    id: "slate",
    name: "Slate",
    character: "Cool and technical. A tool, not a document",
    axis: "Cool blue-gray neutrals, a deep violet accent, statuses as tinted chips",
    cost:
      "The most colored interface of the four: tinted chips add three soft fills to the text column, and a cool page next to a warm chart can look clinical. Yellow highlighter marks are the loudest marks and land on yellow series.",
    statusNote:
      "Confirmed teal, Unconfirmed amber, Unreadable rose, each a tinted chip with dark text. The chips make the check scannable at a glance, at the price of more color on the page.",
    markNote: "Highlighter-yellow disc, ink numeral, ink ring. The most findable mark; it reads as an annotation rather than data because nothing in a chart is ringed in black.",
    neutral: { H: 255, share: 0.22, label: "cool 255°" },
    accent: { H: 292, share: 0.62, label: "violet 292°" },
    status: {
      confirmed: { H: 185, share: 0.9, label: "teal 185°" },
      unconfirmed: { H: 75, share: 0.92, label: "amber 75°" },
      unreadable: { H: 12, share: 0.6, label: "rose 12°" },
    },
    statusStyle: "chip",
    L: { bg: 0.975, raised: 1, text: 0.22, muted: 0.48, border: 0.89, accent: 0.48, status: 0.45, tint: 0.94 },
    marks: { style: "highlighter", fill: { H: 102, share: 0.82, label: "yellow 102°", L: 0.93 }, ink: 0.18, halo: 0.18 },
  },
  {
    id: "gallery",
    name: "Gallery",
    character: "The chart hangs on a gray mat. Two hues, plum and amber",
    axis: "A mid-light gray page with white panels, a plum accent that also means Confirmed",
    cost:
      "The gray mat costs the whole page some brightness and makes text panels a must. Plum doing double duty (actions and Confirmed) means a confirmed value looks clickable. Halo numerals hide the least of the chart but are the hardest marks to find on a busy one.",
    statusNote:
      "Two hues for the whole product. Confirming is the one thing the user does, so Confirmed takes the accent (plum). Unconfirmed is amber. Unreadable is muted gray with a struck circle.",
    markNote: "Bare numerals with a thick white halo, map-label style. No disc, so it covers the least chart. The halo is what keeps it readable over dark areas.",
    neutral: { H: 270, share: 0.05, label: "near-neutral 270°" },
    accent: { H: 340, share: 0.62, label: "plum 340°" },
    status: {
      confirmed: { H: 340, share: 0.62, label: "plum 340° (the accent)" },
      unconfirmed: { H: 78, share: 0.92, label: "amber 78°" },
      unreadable: null,
    },
    statusStyle: "rule",
    L: { bg: 0.935, raised: 1, text: 0.2, muted: 0.45, border: 0.86, accent: 0.47, status: 0.47, tint: 0.955 },
    marks: { style: "halo", fill: { H: 270, share: 0, label: "white", L: 1 }, ink: 0.16, halo: 1 },
  },
  {
    id: "harbor",
    name: "Harbor",
    character: "Calm, light and friendly. Gray and white structure, small pastel accents",
    axis: "A quiet gray-and-white structure, one sparing sky-blue accent, every state a pastel chip",
    cost:
      "The sky blue is the closest accent to a data series in the set: at the lightness a white label needs, it's nearly matplotlib's default blue and in the same family as this chart's bars (see Accent against blue series). The brief's brighter sky (#0EA5E9) can't carry a white label at all (2.8:1). Four pastel hues plus a green check put the most hues on the page of any direction, even kept small. White secondary buttons on a light-gray border are identified by their label alone; the box is about 1.2:1. And a friendly, HR-product feel may read as soft for a tool whose job is checking numbers.",
    statusNote:
      "Pastel chip, darker text of the same hue, icon and words. Confirmed mint with a solid green check circle (the success style), Unconfirmed butter yellow, Unreadable pale pink, and the open question pale blue in the accent's hue. Red is kept out: nothing here is an error.",
    markNote:
      "White disc, near-black numeral, near-black ring: Ledger's construction in pure white. Pastel discs vanish on light charts, and a blue one would join the data.",
    surfaceNote:
      "Assumed inside the prototype only, for the surfaces step: cards and panels 12px radius with a 1px border in the border token and no shadow; buttons 8px radius; chips, wells and the selected state as full pills or circles; icon wells 32px. White secondary buttons with the same 1px border; Skip as a plain gray text button.",
    neutral: { H: 286, share: 0.08, label: "cool gray 286°" },
    accent: { H: 242, share: 0.95, label: "sky 242°" },
    status: {
      confirmed: { H: 155, share: 0.85, label: "mint 155°, check circle green 150°" },
      unconfirmed: { H: 90, share: 0.9, label: "butter 90°" },
      unreadable: { H: 355, share: 0.7, label: "pink 355°" },
    },
    statusStyle: "chip",
    // border L 0.90, not the brief's 0.926 (#E6E6E8): at 0.926 the dark-mode border lands on
    // the card's own lightness (1.04:1) and Harbor's cards lose their edge.
    L: { bg: 0.976, raised: 1, text: 0.21, muted: 0.53, border: 0.9, accent: 0.52, status: 0.45, tint: 0.95 },
    marks: { style: "disc-paper", fill: { H: 286, share: 0, label: "white", L: 1 }, ink: 0.2, halo: 0.2 },
    tint: 0.8,
    wells: true,
    solidCheck: { H: 150, share: 0.95, label: "green 150°", L: 0.6 },
    pastelAsk: true,
  },
  {
    id: "harbor2",
    name: "Harbor 2",
    character: "Harbor, compact and raised. Warm off-white page, white cards with soft shadows, gradient controls",
    axis: "Harbor's palette at a dense, app-like scale, with soft elevation, gradient buttons and a choice of mark containers",
    cost:
      "Against Harbor: the reading gets less room (16px prose survives, but labels, rows and buttons drop to 13–14px, and the claims column is 440px wide). Shadows, gradients and a gray summary card add surface detail right beside the chart, the one thing the brief says the UI must not compete with. The gradient button is deeper than the screenshots' (L 0.55 to 0.46, not about 0.72 to 0.66), because their bright sky can't carry a white label. Inputs need a darker edge than the screenshots (L 0.66, not a hairline) to read as fields. Multicolor marks collide with the status hues and the chart's own series.",
    statusNote:
      "Harbor's pastel chips at 6px radius: Confirmed mint with the solid green check, Unconfirmed butter, Unreadable pink, the open question pale blue. A pale-green stat tile counts Confirmed answers.",
    markNote:
      "Switch with the Marks panel (M): multicolor gradient squares, one accent gradient for all, or Harbor's white discs. Gradient squares carry a white ring and a dark hairline so they survive any backdrop.",
    surfaceNote:
      "Prototype only. Cards 12px radius, hairline border, soft two-layer shadow; floating surfaces 14px radius, larger shadow; buttons 32px tall, 8px radius; inputs 36px, 8px radius; chips 6px radius; grouped container 14px radius with 6px padding, so inner cards are 8px (14 − 6). Dark mode drops shadows for lighter surfaces, a 1px white top highlight and a faint ring.",
    // Warm off-white page (screenshots: #fdfcfa).
    neutral: { H: 80, share: 0.12, label: "warm gray 80°" },
    accent: { H: 242, share: 0.95, label: "sky 242°" },
    status: {
      confirmed: { H: 155, share: 0.85, label: "mint 155°, check circle green 150°" },
      unconfirmed: { H: 90, share: 0.9, label: "butter 90°" },
      unreadable: { H: 355, share: 0.7, label: "pink 355°" },
    },
    statusStyle: "chip",
    L: { bg: 0.988, raised: 1, text: 0.21, muted: 0.53, border: 0.92, accent: 0.5, status: 0.45, tint: 0.95 },
    marks: { style: "disc-paper", fill: { H: 80, share: 0, label: "white", L: 1 }, ink: 0.2, halo: 0.2 },
    tint: 0.8,
    wells: true,
    solidCheck: { H: 150, share: 0.95, label: "green 150°", L: 0.6 },
    pastelAsk: true,
  },
  {
    id: "harbor3",
    name: "Harbor 3",
    character: "Harbor with the marketing site's flat language: a neutral near-white page, pill controls, pastel states, nothing raised",
    axis: "Harbor flattened further: one centered chart, the claims and limits below it, white marks that take a pastel only when connected",
    cost:
      "Against Harbor: the values table and the questions are gone from the reading, so answering and checking numbers happens elsewhere. White marks with the nav's faint edge disappear as shapes on white chart areas and read as bare numerals, which can be mistaken for the chart's own labels. Nine marks share four pastels, so a pastel shows which pair you're on but doesn't name a mark. The primary blue is deeper than the site's #0099FF so a white label passes.",
    statusNote:
      "Harbor's states in the site's pastels: Confirmed mint with a lime check circle, Unconfirmed butter, Unreadable pink, the open question sky. Pill chips with near-black words; only the icon takes the hue. Pastel fill means a state, a solid saturated shape means a mark, an outline means a label.",
    markNote:
      "White marks with the nav's edge and #181818 numerals; claims circles, limits rounded squares. On hover, focus or tap a mark and its partner take one of four pastels kept at least 38° from every state hue (aqua, lavender, apricot, coral). List markers follow the nav into dark mode; chart marks stay white.",
    surfaceNote:
      "Prototype only. No cards, fills, borders or shadows around sections; a hairline under each section header and between list items. Every button a full pill. The floating nav: 545 × 44px, full pill, 12px from the top, white with a 1px ring at 6% black and a 0 1px 2px shadow at 4%, the least that keeps it readable over content.",
    neutral: { H: 90, share: 0, label: "neutral (#FAFAFA)" },
    accent: { H: 249, share: 0.95, label: "sky 249° (#0099FF's hue)" },
    status: {
      confirmed: { H: 155, share: 0.8, label: "mint 155°, check circle lime 129°" },
      unconfirmed: { H: 98, share: 0.9, label: "butter 98°" },
      unreadable: { H: 344, share: 0.8, label: "pink 344°" },
    },
    statusStyle: "chip",
    L: { bg: 0.985, raised: 1, text: 0.21, muted: 0.52, border: 0.9, accent: 0.5, status: 0.45, tint: 0.93 },
    marks: { style: "disc-paper", fill: { H: 90, share: 0, label: "white", L: 1 }, ink: 0.2, halo: 0.2 },
    tint: 0.8,
    wells: true,
    solidCheck: { H: 129, share: 0.93, label: "lime 129°", L: 0.84 },
    checkInk: 0.2,
    chipInk: "text",
    pastelAsk: true,
  },
];

export type Tokens = {
  bg: Color;
  raised: Color;
  text: Color;
  muted: Color;
  border: Color;
  accent: Color;
  onAccent: Color;
  accentTint: Color;
  accentHover: Color;
  // Overlays on the chart image (the spotlight ring) keep light-mode values in both
  // modes: the chart doesn't change with the theme.
  accentOnChart: Color;
  // Text in the open-question chip: the accent, or (pastelAsk) the accent hue at status L.
  askText: Color;
  status: Record<StatusId, { fg: Color; tint: Color }>;
  // Confirmed's solid circle and the check on it (Harbor). Others fall back to the status fg.
  checkSolid: Color;
  checkMark: Color;
};

export type Marks = { fill: Color; ink: Color; halo: Color };

// Tints (chip and highlight fills) take this fraction of their hue's share, so a fill is
// a wash, not a swatch that could pass for a legend key.
const TINT = 0.4;

// Raised surfaces sit toward the viewer: lighter than the page in both modes.
// In dark mode the curve would sink them, so they lift off the dark page instead.
const DARK_LIFT = 0.055;

export function tokens(s: Spec, mode: Mode): Tokens {
  const m = (L: number) => (mode === "light" ? L : remap(L));
  const n = (L: number) => tone(m(L), s.neutral.H, s.neutral.share);
  const acc = s.accent ?? { ...s.neutral, share: s.neutral.share };
  const a = (L: number) => tone(m(L), acc.H, acc.share);
  const st = (h: Hue | null, L: number, fallback: Color, k = 1) => (h ? tone(m(L), h.H, h.share * k) : fallback);

  const bg = n(s.L.bg);
  const raised = mode === "light" ? n(s.L.raised) : tone(remap(s.L.bg) + DARK_LIFT, s.neutral.H, s.neutral.share);
  const text = n(s.L.text);
  const muted = n(s.L.muted);
  const neutralTint = n(s.L.tint);
  const tint = s.tint ?? TINT;

  const status = {} as Tokens["status"];
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    const h = s.status[id];
    // A status with no hue: Confirmed falls back to ink, Unreadable to muted.
    const fallbackFg = id === "unreadable" ? muted : text;
    status[id] = { fg: st(h, s.L.status, fallbackFg), tint: st(h, s.L.tint, neutralTint, tint) };
  }

  return {
    bg,
    raised,
    text,
    muted,
    border: n(s.L.border),
    accent: a(s.L.accent),
    onAccent: a(1),
    accentTint: tone(m(s.L.tint), acc.H, acc.share * tint),
    accentHover: a(s.L.accent - 0.06),
    accentOnChart: tone(s.L.accent, acc.H, acc.share),
    askText: s.pastelAsk ? a(s.L.status) : a(s.L.accent),
    status,
    checkSolid: s.solidCheck ? tone(m(s.solidCheck.L), s.solidCheck.H, s.solidCheck.share) : status.confirmed.fg,
    checkMark: s.solidCheck ? n(s.checkInk ?? 1) : status.confirmed.fg,
  };
}

export function marks(s: Spec): Marks {
  const f = s.marks.fill;
  return {
    fill: tone(f.L, f.H, f.share),
    ink: tone(s.marks.ink, s.neutral.H, 0),
    halo: tone(s.marks.halo, s.neutral.H, 0),
  };
}

// ---- Contrast checks ----

export type Kind = "text" | "ui" | "divider";
export type Check = {
  pair: string;
  kind: Kind;
  lc: number;
  ratio: number;
  pass: boolean | null; // null: reported, no requirement
  need: string;
};

const NEED: Record<Kind, string> = {
  text: "Lc 60, 4.5:1",
  ui: "Lc 30, 3:1",
  divider: "decorative",
};

function check(pair: string, kind: Kind, fg: Color, bg: Color): Check {
  const lc = Math.abs(apcaLc(fg.rgb, bg.rgb));
  const ratio = wcagRatio(fg.rgb, bg.rgb);
  const pass =
    kind === "text" ? lc >= 60 && ratio >= 4.5 : kind === "ui" ? lc >= 30 && ratio >= 3 : null;
  return { pair, kind, lc: round1(lc), ratio: round2(ratio), pass, need: NEED[kind] };
}

const STATUS_NAMES: Record<StatusId, string> = {
  confirmed: "Confirmed",
  unconfirmed: "Unconfirmed",
  unreadable: "Unreadable",
};

// ---- Harbor 2: surfaces, gradients and mark containers ----

export type MarkOption = "multi" | "accent" | "plain";
export const markOptions: { id: MarkOption; label: string }[] = [
  { id: "multi", label: "Multicolor" },
  { id: "accent", label: "Accent" },
  { id: "plain", label: "Harbor" },
];

// Gradient stops for anything with a white label: the lightest stop is the one a white
// label has to pass against, so it's capped at L 0.55 (4.8:1 at sky 242).
const GRAD_TOP = 0.55;
const GRAD_BOTTOM = 0.46;

// Option (a): one hue per claim. Aboard's own set (cyan, green, magenta, gray) lands on
// Harbor's status hues (green = Confirmed 155°, magenta ≈ Unreadable pink 355°, cyan ≈ the
// sky accent), so these are the hues furthest from every status and accent hue that still
// read as four different colors. The nearest status is still 35–60° away.
export const MARK_HUES: { H: number; share: number; label: string }[] = [
  { H: 195, share: 0.9, label: "teal 195°" },
  { H: 300, share: 0.75, label: "violet 300°" },
  { H: 50, share: 0.85, label: "orange 50°" },
  { H: 80, share: 0, label: "gray" },
];

export type Surface = {
  gradTop: Color;
  gradBottom: Color;
  secTop: Color;
  secBottom: Color;
  sunken: Color;
  floating: Color;
  tooltipBg: Color;
  tooltipText: Color;
  focusHalo: Color;
  groupFill: Color;
  groupRing: Color;
  markGrad: { top: Color; bottom: Color; label: string; H: number }[];
  accentMark: { top: Color; bottom: Color };
  markRing: Color;
  markHairline: Color;
  // An input's edge has to identify the field (WCAG 1.4.11), so it can't be the 1.2:1 hairline.
  inputEdge: Color;
};

// Surfaces don't run through the remap curve the way text does: in dark mode they get
// lighter as they rise (page → sunken → card → floating → tooltip), and every gradient
// keeps its light at the top, so the dark stops swap order after remapping.
export function surface(s: Spec, mode: Mode): Surface {
  const acc = s.accent!;
  const N = (L: number) => tone(L, s.neutral.H, s.neutral.share);
  const A = (L: number, k = 1) => tone(L, acc.H, acc.share * k);
  const bgD = remap(s.L.bg);
  const light = mode === "light";
  const grad = (H: number, share: number) => ({
    top: tone(GRAD_TOP, H, share),
    bottom: tone(GRAD_BOTTOM, H, share),
  });
  return {
    gradTop: light ? A(GRAD_TOP) : A(remap(GRAD_BOTTOM)),
    gradBottom: light ? A(GRAD_BOTTOM) : A(remap(GRAD_TOP)),
    secTop: light ? N(1) : N(bgD + 0.085),
    secBottom: light ? N(0.975) : N(bgD + 0.065),
    sunken: light ? N(0.955) : N(bgD + DARK_LIFT - 0.028),
    floating: light ? N(1) : N(bgD + 0.09),
    tooltipBg: light ? N(0.27) : N(0.36),
    tooltipText: N(1),
    focusHalo: light ? A(0.86, 0.5) : A(remap(0.86), 0.5),
    groupFill: light ? A(0.965, 0.35) : A(remap(0.965), 0.35),
    groupRing: light ? A(0.9, 0.5) : A(remap(0.9), 0.5),
    // Marks sit on the chart image, so they keep one set of values in both modes.
    markGrad: MARK_HUES.map((h) => ({ ...grad(h.H, h.share), label: h.label, H: h.H })),
    accentMark: grad(acc.H, acc.share),
    markRing: N(1),
    markHairline: tone(0.2, s.neutral.H, 0),
    inputEdge: light ? N(0.66) : N(remap(0.66)),
  };
}

function surfaceChecks(s: Spec, mode: Mode, t: Tokens): Check[] {
  const u = surface(s, mode);
  const out: Check[] = [
    check("Button label on gradient top", "text", t.onAccent, u.gradTop),
    check("Button label on gradient bottom", "text", t.onAccent, u.gradBottom),
    check("Secondary label on its gradient bottom", "text", t.text, u.secBottom),
    check("Text on stat tile", "text", t.text, u.sunken),
    check("Muted text on stat tile", "text", t.muted, u.sunken),
    check("Text on Confirmed (positive) tile", "text", t.text, t.status.confirmed.tint),
    check("Text on floating surface", "text", t.text, u.floating),
    check("Tooltip text", "text", u.tooltipText, u.tooltipBg),
    check("Text on group fill", "text", t.text, u.groupFill),
    check("Asking text on group fill", "text", t.askText, u.groupFill),
    check("Focus: accent edge on card", "ui", t.accent, t.raised),
    check("Focus: pale halo on page (the accent edge carries it)", "divider", u.focusHalo, t.bg),
    check("Group ring on page", "divider", u.groupRing, t.bg),
    check("Card against page (shadow and border carry it)", "divider", t.raised, t.bg),
    check("Input edge on card", "ui", u.inputEdge, t.raised),
    check("Input text / placeholder (muted) on input", "text", t.muted, t.raised),
    check("Text in message box", "text", t.text, u.sunken),
  ];
  if (mode === "light") {
    for (const g of u.markGrad) out.push(check(`Mark numeral on ${g.label} top`, "text", u.markRing, g.top));
    out.push(check("Mark numeral on accent top", "text", u.markRing, u.accentMark.top));
  }
  return out;
}

// Evidence for option (a): how close each mark hue sits to a status color and to the
// series in the test charts. ΔE is oklab distance; about 0.02 is just noticeable.
const SERIES = [
  { name: "this chart's bars", hex: "#0669e8" },
  { name: "this chart's red line", hex: "#e83020" },
  { name: "stacked: teal band", hex: "#0fb0a1" },
  { name: "stacked: orange band", hex: "#ff8343" },
  { name: "stacked: navy band", hex: "#0e263e" },
  { name: "stacked: yellow band", hex: "#fed70d" },
];

const hueGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

export function markEvidence(s: Spec) {
  const t = tokens(s, "light");
  const u = surface(s, "light");
  const statuses = [
    { name: "Confirmed", c: t.status.confirmed.fg, H: s.status.confirmed!.H },
    { name: "Unconfirmed", c: t.status.unconfirmed.fg, H: s.status.unconfirmed!.H },
    { name: "Unreadable", c: t.status.unreadable.fg, H: s.status.unreadable!.H },
    { name: "Asking / accent", c: t.accent, H: s.accent!.H },
  ];
  const rows = [...u.markGrad, { ...u.accentMark, label: "accent sky 242°", H: s.accent!.H }].map((g) => {
    const mid = tone((GRAD_TOP + GRAD_BOTTOM) / 2, g.H, g.top.share);
    const chromatic = g.top.C > 0.01;
    const nearStatus = chromatic
      ? statuses
          .map((st) => ({ name: st.name, gap: hueGap(g.H, st.H), dE: round2(deltaE(mid, st.c)) }))
          .sort((a, b) => a.gap - b.gap)[0]
      : { name: "none (no hue)", gap: 180, dE: 0 };
    // Nearest series by hue, among chromatic series: hue is what makes a mark read as "that line".
    const nearSeries = chromatic
      ? SERIES.map((x) => {
          const c = fromHex(x.hex);
          return { name: x.name, gap: c.C > 0.05 ? hueGap(g.H, c.H) : 180, dE: round2(deltaE(mid, c)) };
        }).sort((a, b) => a.gap - b.gap)[0]
      : { name: "none (no hue)", gap: 180, dE: 0 };
    return { label: g.label, css: mid.css, top: g.top.css, bottom: g.bottom.css, nearStatus, nearSeries };
  });
  // The edge a backdrop sees: white ring and dark hairline, whatever the fill.
  let worst = Infinity;
  for (let i = 0; i <= 100; i++) {
    const g = tone(i / 100, 0, 0);
    worst = Math.min(worst, Math.max(wcagRatio(u.markRing.rgb, g.rgb), wcagRatio(u.markHairline.rgb, g.rgb)));
  }
  return { rows, edge: round2(worst) };
}

// ---- Harbor 3: flat pills, white marks that take a pastel on hover ----

// Marks rest white with #181818 numerals and the nav's edge. On hover, focus or tap, a
// mark and its partner (chart mark and list marker) take one pastel together.
// Five state hues are off limits, ±30°: mint 155° and the lime check 129° (Confirmed),
// butter 98° (Unconfirmed), pink 344° (Unreadable), sky 249° (Waiting on your answer).
// That leaves 14–68°, 185–219° and 279–314°, room for four clearly different pastels.
// Nine marks share them; only the active pair is ever colored, so a shared pastel never
// shows on two pairs at once.
export const H3_STATE_HUES: { name: string; H: number }[] = [
  { name: "Confirmed (mint)", H: 155 },
  { name: "Confirmed check (lime)", H: 129 },
  { name: "Unconfirmed (butter)", H: 98 },
  { name: "Unreadable (pink)", H: 344 },
  { name: "Waiting on your answer (sky)", H: 249 },
];
export const H3_PASTELS: { label: string; H: number; L: number; share: number }[] = [
  { label: "aqua", H: 200, L: 0.91, share: 0.55 },
  { label: "lavender", H: 292, L: 0.9, share: 0.95 },
  { label: "apricot", H: 60, L: 0.91, share: 0.95 },
  { label: "coral", H: 30, L: 0.9, share: 0.85 },
];
// #181818, the mark numeral, as an oklch token.
const H3_INK_L = fromHex("#181818").L;

// Three ways to put a label on the site's #0099FF, for the button decision.
export function h3ButtonOptions() {
  const site = fromHex("#0099FF");
  const exact = tone(site.L, site.H, 1);
  const white = tone(1, 0, 0);
  const ink = tone(0.2, 0, 0);
  const deep = tone(0.56, site.H, 0.95);
  const opt = (name: string, fg: Color, bg: Color, note: string) => ({
    name,
    fg: fg.css,
    bg: bg.css,
    ratio: round2(wcagRatio(fg.rgb, bg.rgb)),
    lc: round1(Math.abs(apcaLc(fg.rgb, bg.rgb))),
    note,
  });
  return [
    opt("Deeper blue, white label (chosen)", white, deep, "Passes both tests at any size; the fill is L 0.56 instead of 0.67."),
    opt("Site blue, near-black label", ink, exact, "Passes WCAG, fails APCA (Lc 60): dark text on a mid-tone blue reads muddy."),
    opt("Site blue, white large bold label", white, exact, "3.00:1 passes WCAG only as large text (18.66px bold or 24px), and only just."),
  ];
}

export type H3 = {
  primary: Color;
  onPrimary: Color;
  secondaryText: Color;
  nav: Color;
  lavender: Color; // the site's lavender pastel, for tinted pills that aren't states
  markInk: Color; // #181818: numerals on white marks and on every pastel
  listFill: Color; // a list marker at rest: white, or the nav's dark surface in dark mode
  listInk: Color;
  pastels: { fill: Color; label: string; H: number }[];
  inputEdge: Color;
};

export function h3(s: Spec, mode: Mode): H3 {
  const m = (L: number) => (mode === "light" ? L : remap(L));
  const acc = s.accent!;
  const nav = mode === "light" ? tone(1, s.neutral.H, 0) : tone(remap(s.L.bg) + 0.07, s.neutral.H, 0);
  return {
    primary: tone(m(0.56), acc.H, acc.share),
    onPrimary: tone(m(1), acc.H, acc.share),
    secondaryText: tone(m(s.L.status), acc.H, acc.share),
    nav,
    lavender: tone(m(s.L.tint), 290, 0.72),
    markInk: tone(H3_INK_L, 0, 0),
    listFill: nav,
    listInk: tone(m(H3_INK_L), 0, 0),
    // Pastels keep one value in both modes: a chart mark and its list partner match exactly.
    pastels: H3_PASTELS.map((p) => ({ fill: tone(p.L, p.H, p.share), label: p.label, H: p.H })),
    inputEdge: tone(m(0.64), s.neutral.H, 0),
  };
}

function h3Checks(s: Spec, mode: Mode, t: Tokens): Check[] {
  const u = h3(s, mode);
  const out: Check[] = [
    check("Primary label on primary fill", "text", u.onPrimary, u.primary),
    check("Secondary pill label on pale blue", "text", u.secondaryText, t.accentTint),
    check("Text on nav", "text", t.text, u.nav),
    check("Muted text on nav", "text", t.muted, u.nav),
    check("Check on its lime circle", "ui", t.checkMark, t.checkSolid),
    check("Text on lavender pill", "text", t.text, u.lavender),
    check("Input edge on page", "ui", u.inputEdge, t.bg),
    check("Nav against page (its ring carries it)", "divider", u.nav, t.bg),
    check("List marker numeral at rest", "text", u.listInk, u.listFill),
    check("Focus ring on page", "ui", t.accent, t.bg),
  ];
  for (const p of u.pastels) out.push(check(`#181818 on ${p.label} pastel`, "text", u.markInk, p.fill));
  return out;
}

export function h3PastelEvidence(s: Spec) {
  const u = h3(s, "light");
  return u.pastels.map((p) => ({
    label: p.label,
    H: p.H,
    css: p.fill.css,
    hex: p.fill.hex,
    gaps: H3_STATE_HUES.map((st) => ({ name: st.name, gap: hueGap(p.H, st.H) })),
    ratio: round2(wcagRatio(u.markInk.rgb, p.fill.rgb)),
    lc: round1(Math.abs(apcaLc(u.markInk.rgb, p.fill.rgb))),
  }));
}

export function checks(s: Spec, mode: Mode): Check[] {
  const t = tokens(s, mode);
  const out: Check[] = [
    check("Text on page", "text", t.text, t.bg),
    check("Text on raised", "text", t.text, t.raised),
    check("Muted text on page", "text", t.muted, t.bg),
    check("Muted text on raised", "text", t.muted, t.raised),
    check("Border on page", "divider", t.border, t.bg),
    check("Border on raised", "divider", t.border, t.raised),
    check("Link on page", "text", t.accent, t.bg),
    check("Link on raised", "text", t.accent, t.raised),
    check("Button label on accent", "text", t.onAccent, t.accent),
    check("Accent button / focus ring on page", "ui", t.accent, t.bg),
    check("Accent button / focus ring on raised", "ui", t.accent, t.raised),
    check("Asking text on asking tint", "text", t.askText, t.accentTint),
  ];
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    const st = t.status[id];
    const name = STATUS_NAMES[id];
    out.push(check(`${name} on page`, "text", st.fg, t.bg));
    out.push(check(`${name} on raised`, "text", st.fg, t.raised));
    if (s.statusStyle === "chip") out.push(check(`${name} on its tint`, "text", st.fg, st.tint));
    if (s.chipInk) out.push(check(`Chip words on ${name} tint`, "text", t.text, st.tint));
  }
  if (s.solidCheck && s.checkInk === undefined) {
    out.push(check("Check on its green circle", "ui", t.checkMark, t.checkSolid));
    out.push(check("Green circle on Confirmed tint", "ui", t.checkSolid, t.status.confirmed.tint));
    out.push(check("Green circle on raised", "ui", t.checkSolid, t.raised));
  } else if (s.solidCheck) {
    // A light circle with a dark check: the check carries the meaning, the circle is backing.
    out.push(check("Lime circle on Confirmed tint (the dark check carries it)", "divider", t.checkSolid, t.status.confirmed.tint));
  }
  if (s.id === "harbor2") out.push(...surfaceChecks(s, mode, t));
  if (s.id === "harbor3") out.push(...h3Checks(s, mode, t));
  if (s.id === "harbor" || s.id === "harbor2" || s.id === "harbor3") {
    // Labelled buttons pass WCAG 1.4.11 through the label; the box itself is reported.
    out.push(check("Secondary button edge on page (label carries it)", "divider", t.border, t.bg));
  }
  return out;
}

// Marks don't change with the theme, so they're checked once, against themselves and
// against every possible backdrop: a sweep of 101 grays from black to white, plus
// fully saturated sRGB primaries and secondaries. Contrast with a backdrop is
// luminance-only, so the gray sweep covers every color's luminance.
export function markChecks(s: Spec): Check[] {
  if (s.id === "harbor3") {
    // White marks with the nav's edge (a 1px ring at 6% black). The numeral always sits on
    // its own white fill; the shape itself has no edge to speak of on a white chart area.
    const u = h3(s, "light");
    const white = tone(1, 0, 0);
    let worst = Infinity;
    let worstAt = 0;
    for (let i = 0; i <= 100; i++) {
      const g = tone(i / 100, 0, 0);
      const r = wcagRatio(white.rgb, g.rgb);
      if (r < worst) {
        worst = r;
        worstAt = i / 100;
      }
    }
    return [
      check("Numeral (#181818) on its white fill", "text", u.markInk, white),
      {
        pair: `White mark against the chart (worst at L ${worstAt}: the shape disappears, the numeral stays)`,
        kind: "ui",
        lc: 0,
        ratio: round2(worst),
        pass: worst >= 3,
        need: NEED.ui,
      },
    ];
  }
  const k = marks(s);
  const out: Check[] = [];
  if (s.marks.style === "halo") {
    out.push(check("Numeral on its halo", "text", k.ink, k.halo));
  } else {
    out.push(check("Numeral on its disc", "text", k.ink.L === k.fill.L ? k.halo : k.ink, k.fill));
    out.push(check("Ring against disc", "ui", k.halo, k.fill));
  }
  // The edge a backdrop sees: disc and ring, or numeral and halo.
  const a = s.marks.style === "halo" ? k.ink : k.fill;
  const b = k.halo;
  let worst = Infinity;
  let worstLc = Infinity;
  let worstAt = 0;
  for (let i = 0; i <= 100; i++) {
    const g = tone(i / 100, 0, 0);
    const r = Math.max(wcagRatio(a.rgb, g.rgb), wcagRatio(b.rgb, g.rgb));
    const lc = Math.max(Math.abs(apcaLc(a.rgb, g.rgb)), Math.abs(apcaLc(b.rgb, g.rgb)));
    if (r < worst) {
      worst = r;
      worstAt = i / 100;
    }
    worstLc = Math.min(worstLc, lc);
  }
  out.push({
    pair: `Mark edge over any backdrop (worst at L ${worstAt})`,
    kind: "ui",
    lc: round1(worstLc),
    ratio: round2(worst),
    pass: worst >= 3 && worstLc >= 30,
    need: NEED.ui,
  });
  return out;
}

// CSS custom properties for a direction in one mode. P3 values go in a parallel set;
// proto.css swaps them in under @media (color-gamut: p3).
export function cssVars(s: Spec, mode: Mode, p3: boolean): Record<string, string> {
  const t = tokens(s, mode);
  const k = marks(s);
  const v = (c: Color) => (p3 ? c.cssP3 : c.css);
  const vars: Record<string, string> = {
    "--c-bg": v(t.bg),
    "--c-raised": v(t.raised),
    "--c-text": v(t.text),
    "--c-muted": v(t.muted),
    "--c-border": v(t.border),
    "--c-accent": v(t.accent),
    "--c-on-accent": v(t.onAccent),
    "--c-accent-tint": v(t.accentTint),
    "--c-ask-text": v(t.askText),
    "--c-accent-hover": v(t.accentHover),
    "--c-accent-on-chart": v(t.accentOnChart),
    "--c-mark-fill": v(k.fill),
    "--c-mark-ink": v(k.ink),
    "--c-mark-halo": v(k.halo),
    // The two edges every chart overlay is drawn with: a dark one and a light one.
    "--c-mark-dark": v(s.marks.style === "disc-ink" ? k.fill : k.ink),
    "--c-mark-light": v(s.marks.style === "disc-ink" || s.marks.style === "halo" ? k.halo : k.fill),
  };
  vars["--c-check-solid"] = v(t.checkSolid);
  vars["--c-check-mark"] = v(t.checkMark);
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    vars[`--c-${id}`] = v(t.status[id].fg);
    vars[`--c-${id}-tint`] = v(t.status[id].tint);
  }
  if (s.id === "harbor2") {
    const u = surface(s, mode);
    Object.assign(vars, {
      "--h2-grad-top": v(u.gradTop),
      "--h2-grad-bottom": v(u.gradBottom),
      "--h2-sec-top": v(u.secTop),
      "--h2-sec-bottom": v(u.secBottom),
      "--h2-sunken": v(u.sunken),
      "--h2-floating": v(u.floating),
      "--h2-tooltip-bg": v(u.tooltipBg),
      "--h2-tooltip-text": v(u.tooltipText),
      "--h2-focus-halo": v(u.focusHalo),
      "--h2-group-fill": v(u.groupFill),
      "--h2-group-ring": v(u.groupRing),
      "--h2-mark-ring": v(u.markRing),
      "--h2-mark-hairline": v(u.markHairline),
      "--h2-mark-accent-top": v(u.accentMark.top),
      "--h2-mark-accent-bottom": v(u.accentMark.bottom),
      "--h2-input-edge": v(u.inputEdge),
    });
    u.markGrad.forEach((g, i) => {
      vars[`--h2-mark-${i + 1}-top`] = v(g.top);
      vars[`--h2-mark-${i + 1}-bottom`] = v(g.bottom);
    });
    if (mode === "dark") vars["--c-raised"] = v(t.raised);
  }
  if (s.id === "harbor3") {
    const u = h3(s, mode);
    Object.assign(vars, {
      "--h3-primary": v(u.primary),
      "--h3-on-primary": v(u.onPrimary),
      "--h3-secondary-text": v(u.secondaryText),
      "--h3-nav": v(u.nav),
      "--h3-lavender": v(u.lavender),
      "--h3-mark-ink": v(u.markInk),
      "--h3-list-fill": v(u.listFill),
      "--h3-list-ink": v(u.listInk),
      "--h3-input-edge": v(u.inputEdge),
    });
    u.pastels.forEach((p, i) => {
      vars[`--h3-pastel-${i + 1}`] = v(p.fill);
    });
  }
  return vars;
}


// Every direction × mode as CSS, with the P3 layer behind a gamut query.
export function themeCss() {
  const block = (p3: boolean) =>
    specs
      .flatMap((s) =>
        (["light", "dark"] as Mode[]).map((mode) => {
          const body = Object.entries(cssVars(s, mode, p3))
            .map(([k, v]) => `${k}:${v};`)
            .join("");
          return `.proto-color[data-direction="${s.id}"][data-mode="${mode}"]{${body}color-scheme:${mode};}`;
        }),
      )
      .join("\n");
  return `${block(false)}\n@media (color-gamut: p3){\n${block(true)}\n}`;
}

// The accent against blue data series, measured in oklab (Euclidean ΔE; about 0.02 is
// just noticeable). Light-mode accent, since that's what sits beside a chart in daylight.
const SERIES_BLUES = [
  { name: "This chart's bars (sampled)", hex: "#0669e8" },
  { name: "matplotlib default blue", hex: "#1f77b4" },
  { name: "Tableau 10 blue", hex: "#4e79a7" },
  { name: "Excel / Office blue", hex: "#4472c4" },
];

export function seriesChecks(s: Spec) {
  const a = tokens(s, "light").accent;
  return SERIES_BLUES.map((b) => {
    const c = fromHex(b.hex);
    const d = deltaE(a, c);
    const verdict = d < 0.05 ? "near-identical" : d < 0.12 ? "same family" : "distinct";
    return { ...b, oklch: `oklch(${c.L} ${c.C} ${c.H})`, dE: round2(d), verdict };
  });
}
