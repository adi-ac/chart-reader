// PROTOTYPE (2026-11-27): "Copy reading as image", drawn in the browser (gaps.md, items 12 and
// 14). Delete src/app/proto with the prototype.
//
// How: straight onto a canvas, not a DOM layout rasterized (html-to-image and the like). The
// design system's values come in through the page itself: a hidden probe, set to the image's
// theme (data-theme), carries the real token classes (text-body, w-mark, text-ink…), and every
// font, size and color is read off it with getComputedStyle, so nothing here is a raw value and
// the image follows the tokens when they change. The fonts are the page's own (next/font):
// canvas takes the probe's computed font-family, after document.fonts.load has them ready. The
// chart is the same image the screen shows (a same-origin SVG or PNG, or the paste's blob URL),
// so the canvas isn't tainted and toBlob works. Marks are drawn from the screen's own mark
// positions (fractions of the image), with the Mark component's shapes and tokens.
//
// Why not a DOM layout rasterized: an SVG foreignObject can't use the page's fonts unless each
// is inlined as data, Safari taints a canvas that draws one, and the reading screen's layout
// (two columns, hover pairs, the action bar) isn't the image's anyway.
//
// Output: SCALE device pixels per CSS pixel, always 2, whatever the device, so the same reading
// gives the same file everywhere and stays sharp when Slack or a deck scales it.
import type { ScreenClaim, ScreenLimit, ScreenStatus } from "@/lib/reading/screen";
import { type ImageContent, type ImageLayout, HOLDS, cuts } from "./select";

export const SCALE = 2;

export type Theme = "light" | "dark";
export type ChartSource = { src: string; width: number; height: number };

// ---- Tokens, read off a probe ----

type Role = "overline" | "heading" | "body" | "caption" | "label" | "numeral" | "credit";
type Font = { weight: string; family: string; size: number; lh: number; ls: string; upper: boolean };
// Canvas takes the CSS font shorthand; the size is the token's, in CSS pixels.
const fontOf = (f: Font) => `${f.weight} ${f.size}px ${f.family}`;

const ROLE_CLASS: Record<Role, string> = {
  overline: "overline",
  heading: "text-heading font-heading",
  body: "text-body",
  caption: "text-caption",
  label: "text-label",
  numeral: "text-numeral nums-tabular",
  credit: "text-wordmark font-heading",
};

const COLOR_CLASS = {
  page: "text-page",
  ink: "text-ink",
  muted: "text-ink-muted",
  line: "text-line",
  chartEdge: "text-chart-edge",
  listFill: "text-mark-list",
  listInk: "text-mark-list-ink",
  listEdge: "text-mark-list-edge",
  stripe: "text-mark-stripe",
  confirmed: "text-confirmed",
  onConfirmed: "text-on-confirmed",
  confirmedIcon: "text-confirmed-icon",
  unconfirmed: "text-unconfirmed",
  onUnconfirmed: "text-on-unconfirmed",
  unconfirmedIcon: "text-unconfirmed-icon",
  unreadable: "text-unreadable",
  onUnreadable: "text-on-unreadable",
  unreadableIcon: "text-unreadable-icon",
  question: "text-question",
  onQuestion: "text-on-question",
  questionIcon: "text-question-icon",
} as const;

// The chart marks take the chart's tone, not the theme (Mark.tsx): read inside dark-chart for a
// dark version.
const CHART_MARK_CLASS = { fill: "text-mark", edge: "text-mark-edge", ink: "text-mark-ink" } as const;

const SIZE_CLASS = {
  mark: "w-mark",
  marker: "w-marker",
  meta: "w-meta",
  item: "w-item",
  inline: "w-inline",
  tag: "w-tag",
  chart: "w-chart",
  s1: "w-1",
  s1_5: "w-1.5",
  s2: "w-2",
  s2_5: "w-2.5",
  s3: "w-3",
  s3_5: "w-3.5",
  s4: "w-4",
  s6: "w-6",
  s8: "w-8",
  s12: "w-12",
} as const;

type Tokens = {
  type: Record<Role, Font>;
  color: Record<keyof typeof COLOR_CLASS | `mark${Capitalize<keyof typeof CHART_MARK_CLASS>}`, string>;
  size: Record<keyof typeof SIZE_CLASS, number>;
  radius: { chart: number; limit: number };
  stripe: { width: number; period: number };
};

function readTokens(theme: Theme, tone: Theme): Tokens {
  const root = document.createElement("div");
  root.setAttribute("data-theme", theme);
  root.setAttribute("aria-hidden", "true");
  root.className = "pointer-events-none invisible fixed top-0 left-0";
  const add = (cls: string, parent: HTMLElement = root, text = "") => {
    const el = document.createElement("div");
    el.className = cls;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  const roles = Object.fromEntries(Object.entries(ROLE_CLASS).map(([k, c]) => [k, add(c, root, "Ag")]));
  const colors = Object.fromEntries(Object.entries(COLOR_CLASS).map(([k, c]) => [k, add(c)]));
  const chartTone = add(tone === "dark" ? "dark-chart" : "");
  const marks = Object.fromEntries(Object.entries(CHART_MARK_CLASS).map(([k, c]) => [k, add(c, chartTone)]));
  const sizes = Object.fromEntries(Object.entries(SIZE_CLASS).map(([k, c]) => [k, add(`h-0 ${c}`)]));
  const chartRadius = add("rounded-chart");
  const limitRadius = add("rounded-mark-limit");
  document.body.appendChild(root);
  try {
    const type = Object.fromEntries(
      Object.entries(roles).map(([k, el]) => {
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize);
        const lh = cs.lineHeight === "normal" ? size * 1.2 : parseFloat(cs.lineHeight);
        return [
          k,
          {
            weight: cs.fontWeight,
            family: cs.fontFamily,
            size,
            lh,
            ls: cs.letterSpacing === "normal" ? "0em" : cs.letterSpacing,
            upper: cs.textTransform === "uppercase",
          },
        ];
      }),
    ) as Tokens["type"];
    const color = Object.fromEntries([
      ...Object.entries(colors).map(([k, el]) => [k, getComputedStyle(el).color]),
      ...Object.entries(marks).map(([k, el]) => [`mark${k[0].toUpperCase()}${k.slice(1)}`, getComputedStyle(el).color]),
    ]) as Tokens["color"];
    const size = Object.fromEntries(Object.entries(sizes).map(([k, el]) => [k, el.getBoundingClientRect().width])) as Tokens["size"];
    const rootStyle = getComputedStyle(document.documentElement);
    return {
      type,
      color,
      size,
      radius: {
        chart: parseFloat(getComputedStyle(chartRadius).borderTopLeftRadius),
        limit: parseFloat(getComputedStyle(limitRadius).borderTopLeftRadius),
      },
      stripe: {
        width: parseFloat(rootStyle.getPropertyValue("--mark-stripe-width")) || 1,
        period: parseFloat(rootStyle.getPropertyValue("--mark-stripe-period")) || 4,
      },
    };
  } finally {
    root.remove();
  }
}

// ---- Drawing helpers ----

type Ctx = CanvasRenderingContext2D;

function setFont(ctx: Ctx, f: Font) {
  ctx.font = fontOf(f);
  if ("letterSpacing" in ctx) ctx.letterSpacing = f.ls;
}

/** Lines that fit `width`, at most `clamp` of them (the last cut with an ellipsis). */
function wrap(ctx: Ctx, f: Font, text: string, width: number, clamp: number | null = null): string[] {
  setFont(ctx, f);
  const words = (f.upper ? text.toUpperCase() : text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  if (clamp !== null && lines.length > clamp) {
    const kept = lines.slice(0, clamp);
    let last = kept[clamp - 1];
    while (last && ctx.measureText(`${last}…`).width > width) last = last.replace(/\s*\S+$/, "");
    kept[clamp - 1] = `${last.replace(/[,;:.]$/, "")}…`;
    return kept;
  }
  return lines;
}

/** Text lines from `top`, each on its line box as CSS sets it (half-leading above). */
function drawLines(ctx: Ctx, f: Font, lines: string[], x: number, top: number, color: string, align: CanvasTextAlign = "left") {
  setFont(ctx, f);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText("Hg");
  const ascent = m.fontBoundingBoxAscent;
  const descent = m.fontBoundingBoxDescent;
  const half = (f.lh - (ascent + descent)) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, top + i * f.lh + half + ascent));
  return top + lines.length * f.lh;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}

// StatusIcon's paths (src/components/ui/icons.tsx), on its 16-unit grid.
const ICON = {
  check: "M4.8 8.3l2.2 2.2 4.2-4.4",
  half: "M8 2a6 6 0 0 1 0 12z",
  slash: "M3.8 12.2l8.4-8.4",
  question: "M6.2 6.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4",
};

function statusIcon(ctx: Ctx, t: Tokens, kind: ScreenStatus["kind"], x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.lineWidth = 1.75; // the icons' stroke, on their 16-unit grid
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ring = (color: string) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(8, 8, 6, 0, Math.PI * 2);
    ctx.stroke();
  };
  if (kind === "confirmed") {
    ctx.fillStyle = t.color.confirmedIcon;
    ctx.beginPath();
    ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = t.color.confirmed;
    ctx.stroke(new Path2D(ICON.check));
  } else if (kind === "unconfirmed") {
    ring(t.color.unconfirmedIcon);
    ctx.fillStyle = t.color.unconfirmedIcon;
    ctx.fill(new Path2D(ICON.half));
  } else if (kind === "unreadable") {
    ring(t.color.unreadableIcon);
    ctx.stroke(new Path2D(ICON.slash));
  } else {
    ring(t.color.questionIcon);
    ctx.lineJoin = "miter";
    ctx.stroke(new Path2D(ICON.question));
    ctx.fillStyle = t.color.questionIcon;
    ctx.beginPath();
    ctx.arc(8, 11.6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const CHIP: Record<ScreenStatus["kind"], { fill: keyof Tokens["color"]; ink: keyof Tokens["color"]; words: string }> = {
  confirmed: { fill: "confirmed", ink: "onConfirmed", words: "Confirmed" },
  unconfirmed: { fill: "unconfirmed", ink: "onUnconfirmed", words: "Unconfirmed" },
  unreadable: { fill: "unreadable", ink: "onUnreadable", words: "Unreadable" },
  question: { fill: "question", ink: "onQuestion", words: "Waiting on your answer" },
};

/** A StatusChip: its fill, icon and words on one line, cut to `maxW`. Returns its bottom. */
function chip(ctx: Ctx, t: Tokens, status: ScreenStatus, x: number, y: number, maxW: number) {
  const s = t.size;
  const f = t.type.label;
  const c = CHIP[status.kind];
  const padStart = s.s2;
  const padEnd = s.s2_5;
  const gap = s.s1_5;
  const icon = s.s3_5;
  const room = maxW - padStart - icon - gap - padEnd;
  const [words] = wrap(ctx, f, status.words ?? c.words, room, 1);
  setFont(ctx, f);
  const w = padStart + icon + gap + ctx.measureText(words).width + padEnd;
  const h = s.tag;
  ctx.fillStyle = t.color[c.fill];
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  statusIcon(ctx, t, status.kind, x + padStart, y + (h - icon) / 2, icon);
  drawLines(ctx, { ...f, lh: h }, [words], x + padStart + icon + gap, y, t.color[c.ink]);
  return y + h;
}

type MarkKind = "claim" | "limit";

/** A Mark at rest: on the chart (the chart's tone) or as a note's list marker (the theme's). */
function mark(ctx: Ctx, t: Tokens, kind: MarkKind, label: string, cx: number, cy: number, onChart: boolean, wholeChart = false) {
  const d = t.size.mark;
  const x = cx - d / 2;
  const y = cy - d / 2;
  const r = kind === "claim" ? d / 2 : t.radius.limit;
  roundRect(ctx, x, y, d, d, r);
  ctx.fillStyle = onChart ? t.color.markFill : t.color.listFill;
  ctx.fill();
  if (wholeChart) {
    // mark-stripes: 45° lines, one every period measured across them.
    ctx.save();
    roundRect(ctx, x, y, d, d, r);
    ctx.clip();
    ctx.strokeStyle = t.color.stripe;
    ctx.lineWidth = t.stripe.width;
    const step = t.stripe.period * Math.SQRT2;
    ctx.beginPath();
    for (let o = -d; o < d * 2; o += step) {
      ctx.moveTo(x + o, y + d);
      ctx.lineTo(x + o + d, y);
    }
    ctx.stroke();
    ctx.restore();
  }
  // The edge: stroke-2, centered on the shape's edge, as Mark's SVG rect draws it.
  roundRect(ctx, x, y, d, d, r);
  ctx.strokeStyle = onChart ? t.color.markEdge : t.color.listEdge;
  ctx.lineWidth = 2; // Mark's stroke-2
  ctx.stroke();
  const f = t.type.numeral;
  setFont(ctx, f);
  ctx.fillStyle = onChart ? t.color.markInk : t.color.listInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(label);
  ctx.fillText(label, cx, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}

type Note = { kind: MarkKind; id: string; text: string; status: ScreenStatus | null; wholeChart: boolean };

const notes = (c: ImageContent): { claims: Note[]; limits: Note[] } => ({
  claims: c.claims.map((n: ScreenClaim) => ({ kind: "claim", id: n.id, text: n.text, status: n.status, wholeChart: false })),
  limits: c.limits.map((n: ScreenLimit) => ({ kind: "limit", id: n.id, text: n.text, status: n.status, wholeChart: !n.mark })),
});

/** A note: its list marker, its text and its chip, as NoteItem lays them out. Returns its bottom. */
function note(ctx: Ctx, t: Tokens, n: Note, x: number, y: number, w: number, clamp: number | null) {
  const f = t.type.body;
  const indent = t.size.mark + t.size.marker;
  const lines = wrap(ctx, f, n.text, w - indent, clamp);
  // The marker sits on the first line's center.
  mark(ctx, t, n.kind, n.id, x + t.size.mark / 2, y + f.lh / 2, false, n.wholeChart);
  let bottom = drawLines(ctx, f, lines, x + indent, y, t.color.ink);
  // Confirmed answers show once, by the headline (confirmedChips), not again on every note that
  // carries them; an open question can't be on a copied reading. Unconfirmed and Unreadable
  // travel with their notes.
  if (n.status && (n.status.kind === "unconfirmed" || n.status.kind === "unreadable"))
    bottom = chip(ctx, t, n.status, x + indent, bottom + t.size.meta, w - indent);
  return bottom;
}

function noteList(ctx: Ctx, t: Tokens, list: Note[], x: number, y: number, w: number, clamp: number | null) {
  let bottom = y;
  list.forEach((n, i) => {
    bottom = note(ctx, t, n, x, i === 0 ? bottom : bottom + t.size.item, w, clamp);
  });
  return bottom;
}

/** The chart, its corners and faint edge as ChartFigure draws it, with the included notes' marks. */
function chart(ctx: Ctx, t: Tokens, img: HTMLImageElement, src: ChartSource, x: number, y: number, w: number, c: ImageContent) {
  const h = (w * src.height) / src.width;
  ctx.save();
  roundRect(ctx, x, y, w, h, t.radius.chart);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
  // chart-edge: one device pixel, inside the image.
  const hair = 1 / SCALE;
  roundRect(ctx, x + hair / 2, y + hair / 2, w - hair, h - hair, t.radius.chart);
  ctx.strokeStyle = t.color.chartEdge;
  ctx.lineWidth = hair;
  ctx.stroke();
  for (const n of c.claims) mark(ctx, t, "claim", n.id, x + n.mark.x * w, y + n.mark.y * h, true);
  for (const n of c.limits) if (n.mark) mark(ctx, t, "limit", n.id, x + n.mark.x * w, y + n.mark.y * h, true);
  return y + h;
}

/** The confirmed answers, once each, as Confirmed chips in a row that wraps (inline apart). */
function confirmedChips(ctx: Ctx, t: Tokens, words: string[], x: number, y: number, w: number) {
  const gap = t.size.inline;
  let cx = x;
  let top = y;
  for (const wds of words) {
    // Measure on a scratch canvas first, to know whether it fits on this row.
    const width = chipWidth(t, wds, w);
    if (cx > x && cx + width > x + w) {
      cx = x;
      top += t.size.tag + gap;
    }
    chip(ctx, t, { kind: "confirmed", words: wds }, cx, top, w);
    cx += width + gap;
  }
  return words.length ? top + t.size.tag : y;
}

let scratchCtx: Ctx | null = null;
const scratch = () => (scratchCtx ??= document.createElement("canvas").getContext("2d")!);

function chipWidth(t: Tokens, words: string, maxW: number) {
  const ctx = scratch();
  const s = t.size;
  const room = maxW - s.s2 - s.s3_5 - s.s1_5 - s.s2_5;
  const [cut] = wrap(ctx, t.type.label, words, room, 1);
  setFont(ctx, t.type.label);
  return s.s2 + s.s3_5 + s.s1_5 + ctx.measureText(cut).width + s.s2_5;
}

const CREDIT = "Read with ChartReader";

/** The credit: "Read with" in the caption, "ChartReader" in the wordmark's face. */
function credit(ctx: Ctx, t: Tokens, x: number, top: number, align: "left" | "right" = "left") {
  const cap = t.type.caption;
  const [lead, name] = [CREDIT.replace(/ChartReader$/, ""), "ChartReader"];
  // The name in the wordmark's face and weight, at the caption's size.
  const word = { ...t.type.credit, size: cap.size, lh: cap.lh };
  setFont(ctx, cap);
  const leadW = ctx.measureText(lead).width;
  setFont(ctx, word);
  const nameW = ctx.measureText(name).width;
  const start = align === "left" ? x : x - leadW - nameW;
  drawLines(ctx, cap, [lead], start, top, t.color.muted);
  drawLines(ctx, word, [name], start + leadW, top, t.color.muted);
  return top + cap.lh;
}

function frame(ctx: Ctx, t: Tokens, w: number, h: number) {
  ctx.fillStyle = t.color.page;
  ctx.fillRect(0, 0, w, h);
  // A one-device-pixel edge in the hairline's color, so a light image doesn't melt into a
  // white page and a dark one into a dark theme. No radius: Slack and decks round or crop.
  const hair = 1 / SCALE;
  ctx.strokeStyle = t.color.line;
  ctx.lineWidth = hair;
  ctx.strokeRect(hair / 2, hair / 2, w - hair, h - hair);
}

function sectionTitle(ctx: Ctx, t: Tokens, title: string, x: number, y: number, w: number) {
  const f = t.type.overline;
  return drawLines(ctx, f, wrap(ctx, f, title, w), x, y, t.color.muted) + t.size.meta;
}

// ---- The three directions ----

// overflow: a fixed-size direction's words ran past the credit, so it takes fewer notes.
type Painted = { width: number; height: number; content: ImageContent; overflow?: boolean };
type Paint = (ctx: Ctx, t: Tokens, img: HTMLImageElement, src: ChartSource, c: ImageContent, height: number | null) => Painted;

// Card: the reading as a portrait card, as wide as the reading's chart (w-chart) plus a 24px
// margin; the first four claims and three key limits in full, under section titles.
const card: Paint = (ctx, t, img, src, c, height) => {
  const s = t.size;
  const pad = s.s6;
  const w = s.chart;
  const width = w + pad * 2;
  if (height !== null) frame(ctx, t, width, height);
  let y = pad;
  y = drawLines(ctx, t.type.overline, wrap(ctx, t.type.overline, c.overline, w), pad, y, t.color.muted) + s.s3;
  y = drawLines(ctx, t.type.heading, wrap(ctx, t.type.heading, c.headline, w), pad, y, t.color.ink);
  if (c.confirmed.length) y = confirmedChips(ctx, t, c.confirmed, pad, y + s.s4, w);
  y = chart(ctx, t, img, src, pad, y + s.s6, w, c);
  const { claims, limits } = notes(c);
  if (claims.length) y = noteList(ctx, t, claims, pad, sectionTitle(ctx, t, "What it shows", pad, y + s.s8, w), w, null);
  if (limits.length) y = noteList(ctx, t, limits, pad, sectionTitle(ctx, t, "What it can’t tell you", pad, y + s.s8, w), w, null);
  y = credit(ctx, t, pad, y + s.s8);
  return { width, height: y + pad, content: c };
};

// Slide: 16:9 for a deck, 960 × 540 CSS pixels (1920 × 1080). The chart fills the left half,
// centered top to bottom; the words take the right, the credit at its foot.
const SLIDE = { width: 960, ratio: 9 / 16 };
const slide: Paint = (ctx, t, img, src, c, height) => {
  const s = t.size;
  const width = SLIDE.width;
  const h = Math.round(width * SLIDE.ratio);
  const pad = s.s12;
  const gap = s.s8;
  const inner = width - pad * 2 - gap;
  let cw = Math.round(inner / 2);
  let ch = (cw * src.height) / src.width;
  if (ch > h - pad * 2) {
    ch = h - pad * 2;
    cw = (ch * src.width) / src.height;
  }
  const tx = pad + cw + gap;
  const tw = width - tx - pad;
  if (height !== null) frame(ctx, t, width, h);
  chart(ctx, t, img, src, pad, (h - ch) / 2, cw, c);
  let y = pad;
  y = drawLines(ctx, t.type.overline, wrap(ctx, t.type.overline, c.overline, tw), tx, y, t.color.muted) + s.s3;
  y = drawLines(ctx, t.type.heading, wrap(ctx, t.type.heading, c.headline, tw, 5), tx, y, t.color.ink);
  if (c.confirmed.length) y = confirmedChips(ctx, t, c.confirmed, tx, y + s.s4, tw);
  const { claims, limits } = notes(c);
  const list = [...claims, ...limits];
  if (list.length) y = noteList(ctx, t, list, tx, y + s.s6, tw, null);
  const creditTop = h - pad - t.type.caption.lh;
  credit(ctx, t, tx, creditTop);
  return { width, height: h, content: c, overflow: y > creditTop - s.s4 }
};

// Glance: a square for a chat thread, 480 × 480 CSS pixels (960 × 960), which Slack shows close
// to full size: the headline (three lines at most), the confirmed answers, two claims and one key
// limit cut to two lines each, and the chart in the height that's left: 3/8 of the square at
// most, and a cut with fewer notes before it goes under 1/4. The credit at the foot.
const GLANCE = 480;
const glance: Paint = (ctx, t, img, src, c, height) => {
  const s = t.size;
  const width = GLANCE;
  const h = GLANCE;
  const pad = s.s6;
  const w = width - pad * 2;
  if (height !== null) frame(ctx, t, width, h);
  const { claims, limits } = notes(c);
  const list = [...claims, ...limits];
  const creditTop = h - pad - t.type.caption.lh;
  // The words' heights first, on the scratch canvas, so the chart can take what's left.
  const headline = wrap(ctx, t.type.heading, c.headline, w, 3);
  const headlineH = headline.length * t.type.heading.lh;
  const chipsH = c.confirmed.length ? confirmedChips(scratch(), t, c.confirmed, 0, 0, w) + s.s4 : 0;
  const notesH = list.length ? noteList(scratch(), t, list, 0, 0, w, HOLDS.glance.clamp) + s.s4 : 0;
  const room = creditTop - s.s3 - (pad + headlineH + s.s4 + s.s4 + chipsH + notesH);
  let ch = Math.min((h * 3) / 8, room);
  let cw = (ch * src.width) / src.height;
  if (cw > w) {
    cw = w;
    ch = (cw * src.height) / src.width;
  }
  let y = drawLines(ctx, t.type.heading, headline, pad, pad, t.color.ink);
  y = chart(ctx, t, img, src, pad + (w - cw) / 2, y + s.s4, cw, c) + s.s4;
  if (c.confirmed.length) y = confirmedChips(ctx, t, c.confirmed, pad, y, w) + s.s4;
  if (list.length) noteList(ctx, t, list, pad, y, w, HOLDS.glance.clamp);
  credit(ctx, t, width - pad, creditTop, "right");
  return { width, height: h, content: c, overflow: ch < h / 4 };
};

const PAINT: Record<ImageLayout, Paint> = { card, slide, glance };

// ---- Render ----

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`The chart image didn't load: ${src}`));
    img.src = src;
  });
}

export type Rendered = { blob: Blob; width: number; height: number; content: ImageContent };

/** The reading as a PNG, at SCALE device pixels per CSS pixel. */
export async function renderReadingImage({
  content,
  layout,
  theme,
  tone,
  chart: src,
}: {
  content: ImageContent;
  layout: ImageLayout;
  theme: Theme;
  // The chart image's tone: "dark" for a chart's dark version (its marks rest on the dark fill).
  tone: Theme;
  chart: ChartSource;
}): Promise<Rendered> {
  const t = readTokens(theme, tone);
  // The page's fonts, ready before the first measure. next/font's metric-matched fallback faces
  // point at local() fonts a machine may not have, and those reject: the real face still loads.
  await Promise.all(Object.values(t.type).map((f) => document.fonts.load(fontOf(f), "AgChartReader0123").catch(() => [])));
  const img = await loadImage(src.src);
  const paint = PAINT[layout];

  // Measure on a scratch canvas: a fixed size takes the best cut that fits (select.ts, cuts).
  let measured = paint(scratch(), t, img, src, content, null);
  for (const cut of cuts(content)) {
    measured = paint(scratch(), t, img, src, cut, null);
    if (!measured.overflow) break;
  }
  const final = measured.content;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(measured.width * SCALE);
  canvas.height = Math.round(measured.height * SCALE);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  paint(ctx, t, img, src, final, measured.height);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The canvas gave no PNG"))), "image/png"),
  );
  return { blob, width: canvas.width, height: canvas.height, content: final };
}
