// PROTOTYPE /proto/color — throwaway. Four color directions for the reading screen.
//
// Each direction is a handful of fixed hues. Every token is tone(L, H, share): chroma is a
// share of that hue's sRGB ceiling at that lightness (and the same share of the P3 ceiling
// for wide-gamut screens). Light mode sets L per role; dark mode runs every L through one
// shared remap curve, keeping hue and share. Marks are the exception: they sit on the chart
// image, which doesn't change with the theme, so they're the same in both modes.

import { type Color, apcaLc, round1, round2, tone, wcagRatio } from "./color";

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
  status: Record<StatusId, { fg: Color; tint: Color }>;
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

  const status = {} as Tokens["status"];
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    const h = s.status[id];
    // A status with no hue: Confirmed falls back to ink, Unreadable to muted.
    const fallbackFg = id === "unreadable" ? muted : text;
    status[id] = { fg: st(h, s.L.status, fallbackFg), tint: st(h, s.L.tint, neutralTint, TINT) };
  }

  return {
    bg,
    raised,
    text,
    muted,
    border: n(s.L.border),
    accent: a(s.L.accent),
    onAccent: a(1),
    accentTint: tone(m(s.L.tint), acc.H, acc.share * TINT),
    accentHover: a(s.L.accent - 0.06),
    accentOnChart: tone(s.L.accent, acc.H, acc.share),
    status,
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
    check("Asking text on asking tint", "text", t.accent, t.accentTint),
  ];
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    const st = t.status[id];
    const name = STATUS_NAMES[id];
    out.push(check(`${name} on page`, "text", st.fg, t.bg));
    out.push(check(`${name} on raised`, "text", st.fg, t.raised));
    if (s.statusStyle === "chip") out.push(check(`${name} on its tint`, "text", st.fg, st.tint));
  }
  return out;
}

// Marks don't change with the theme, so they're checked once, against themselves and
// against every possible backdrop: a sweep of 101 grays from black to white, plus
// fully saturated sRGB primaries and secondaries. Contrast with a backdrop is
// luminance-only, so the gray sweep covers every color's luminance.
export function markChecks(s: Spec): Check[] {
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
    "--c-accent-hover": v(t.accentHover),
    "--c-accent-on-chart": v(t.accentOnChart),
    "--c-mark-fill": v(k.fill),
    "--c-mark-ink": v(k.ink),
    "--c-mark-halo": v(k.halo),
    // The two edges every chart overlay is drawn with: a dark one and a light one.
    "--c-mark-dark": v(s.marks.style === "disc-ink" ? k.fill : k.ink),
    "--c-mark-light": v(s.marks.style === "disc-ink" || s.marks.style === "halo" ? k.halo : k.fill),
  };
  for (const id of ["confirmed", "unconfirmed", "unreadable"] as StatusId[]) {
    vars[`--c-${id}`] = v(t.status[id].fg);
    vars[`--c-${id}-tint`] = v(t.status[id].tint);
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
