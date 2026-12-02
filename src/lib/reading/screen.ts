/**
 * The reading screen's shape, and the one function that fills it from a contract reading.
 *
 *   const result = toReadingScreen(reading, { image, answers });
 *   if (result.ok) render(result.screen);
 *
 * Every rule here was decided by Adi on 2026-11-18 (docs/decisions/reading.md, "The reading
 * contract feeds the screen"). The contract (contract.ts) stays the source of truth: nothing
 * on the screen is invented, and what the contract can't carry is left off.
 *
 * - Only the "read" path has a screen. Can't-read, crop and not-supported aren't designed
 *   (gaps.md), so they come back as `no_screen_for_path`.
 * - Answers are the person's, so they come in beside the reading: per question, a choice
 *   or "skipped"; a question with no answer is open. An answer other than the best guess
 *   would change the claims' values, which only a re-read can do, so it comes back as
 *   `needs_reread`.
 *
 * Run the tests: npm run test:reading
 */
import type { ClaimTagKind, LimitTagKind } from "../../components/ui/Tag";
import type { StatusKind } from "../../components/ui/StatusChip";
import { splitFirstSentence } from "../../components/ui/headline";
import type { Chart, Claim, Limit, Question, Reading, Region } from "./contract";

/** A mark's center, as fractions of the image's width and height (0 to 1). */
export type Point = { x: number; y: number };

export type ScreenStatus = { kind: StatusKind; words?: string };

type Note<Tag> = {
  /** "1", "2"… for claims, "A", "B"… for limits: what the marks show. */
  id: string;
  /** The contract's id ("c1", "l1"). */
  sourceId: string;
  text: string;
  tag: Tag;
  /** NoteRange's text. Null leaves NoteRange out. */
  range: string | null;
  status: ScreenStatus | null;
  /** Null for a limit with nowhere on the chart to point: it covers the whole chart. */
  mark: Point | null;
  /** The span outlined on the chart (ChartMark's range variant). Claims only. */
  span?: Region;
  /** What the note is about on the chart, for the Walkthrough's band (2026-12-02): a claim's
   *  evidence regions, in order; a limit's anchor (its trap's first evidence region, else its
   *  question's spotlight). Empty for a limit that covers the whole chart. */
  areas: Region[];
  /** What a screen reader hears on the chart mark, or on a limit with no mark. */
  markDescription: string;
};

export type ScreenClaim = Note<ClaimTagKind> & { mark: Point };
export type ScreenLimit = Note<LimitTagKind>;

/** The image needs its size: marks are placed in pixels at the narrowest chart. */
export type ChartImage = { width: number; height: number };

export type ReadingScreen<I extends ChartImage = ChartImage> = {
  image: I;
  alt: string;
  overline: string;
  headline: string;
  subheading: string | null;
  claims: ScreenClaim[];
  limits: ScreenLimit[];
};

export type Answer = { choiceId: string } | "skipped";
/** By question id. A question that isn't here is still open. */
export type Answers = Readonly<Record<string, Answer>>;

/**
 * The chart's own printed text, where it's known (the recreated charts: draw.py measures every
 * text element), as fractions of the image like a Region. Marks never cover the header (title,
 * subtitle, logo, legend), and cover other text (axis and data labels, notes, the footer) only
 * where no spot beside their region is free of it.
 */
export type MarkAvoid = { header: Region[]; text: Region[] };

export type ScreenResult<I extends ChartImage = ChartImage> =
  | {
      ok: true;
      screen: ReadingScreen<I>;
      /** Rules the mapping couldn't keep, for example marks closer than 44px. Never silent. */
      warnings: string[];
      /**
       * With `avoid`: where a mark had to give way, so nothing is silent: a mark that covers some
       * printed text (no spot beside its region was clear), and one that sits further from its
       * region than a radius (nothing nearer was clear of the header and 44px from the others).
       */
      placementNotes: string[];
    }
  | { ok: false; reason: "no_screen_for_path" | "needs_reread" | "bad_answer"; message: string };

export function toReadingScreen<I extends ChartImage>(
  reading: Reading,
  { image, answers = {}, avoid }: { image: I; answers?: Answers; avoid?: MarkAvoid },
): ScreenResult<I> {
  if (reading.path !== "read") {
    return {
      ok: false,
      reason: "no_screen_for_path",
      message: `The ${reading.path} path has no designed screen yet (gaps.md).`,
    };
  }
  const { chart, questions, claims, limits } = reading;

  // The answers: each must name a question and one of its choices.
  const byId = new Map(questions.map((q) => [q.id, q]));
  for (const [id, answer] of Object.entries(answers)) {
    const q = byId.get(id);
    if (!q) return { ok: false, reason: "bad_answer", message: `No question ${id}.` };
    if (answer !== "skipped" && !q.choices.some((c) => c.id === answer.choiceId)) {
      return { ok: false, reason: "bad_answer", message: `Question ${id} has no choice ${answer.choiceId}.` };
    }
    if (answer !== "skipped" && answer.choiceId !== q.bestGuessChoiceId) {
      return {
        ok: false,
        reason: "needs_reread",
        message: `Question ${id} was answered with ${answer.choiceId}, not the best guess the claims were written on (${q.bestGuessChoiceId}). Only a re-read can change their values.`,
      };
    }
  }
  const state = (id: string): QuestionState => {
    const a = answers[id];
    if (a === undefined) return { kind: "open" };
    if (a === "skipped") return { kind: "skipped" };
    const q = byId.get(id)!;
    return { kind: "confirmed", label: q.choices.find((c) => c.id === a.choiceId)!.label };
  };

  const warnings: string[] = [];
  if (limits.length > 26) warnings.push(`${limits.length} limits; marks run out of letters after Z`);

  const claimIds = claims.map((_, i) => String(i + 1));
  const limitIds = limits.map((_, i) => String.fromCharCode(65 + (i % 26)));

  // Where each note points: a claim at its first evidence region, a limit at its trap's
  // first evidence region, else its question's spotlight, else nowhere.
  const claimAnchors = claims.map((c) => c.evidence[0]?.region ?? null);
  const limitAnchors = limits.map((l) => limitAnchor(l, chart, questions));
  claims.forEach((c, i) => {
    if (!claimAnchors[i]) warnings.push(`claim ${claimIds[i]} (${c.id}) has no evidence; its mark sits at the chart's center`);
  });

  const placementNotes: string[] = [];
  const claimAreas = claims.map((c) => c.evidence.map((e) => e.region));
  // In a stacked bar chart a segment's neighbours are other segments, so a mark beside one reads as
  // pointing at the next (2026-11-28, Pew tax): a claim about a bar segment prefers a spot inside it.
  const insideRegion = claims.map((c) => chart.stacked && c.evidence[0]?.kind === "bar");
  const placed = placeMarks([...claimAnchors, ...limitAnchors], image, [...claimIds, ...limitIds], warnings, avoid, placementNotes, claimAreas, insideRegion);

  const screenClaims: ScreenClaim[] = claims.map((c, i) => {
    const id = claimIds[i];
    const range = c.evidence[0]?.label ?? null;
    const span = c.evidence.find((e) => e.kind === "range")?.region;
    return {
      id,
      sourceId: c.id,
      text: c.text,
      tag: CLAIM_TAG[c.basis],
      range,
      status: claimStatus(c, state),
      mark: placed[i] ?? { x: 0.5, y: 0.5 },
      ...(span ? { span } : {}),
      areas: c.evidence.map((e) => e.region),
      markDescription: range ? `Claim ${id}: ${range}` : `Claim ${id}`,
    };
  });

  const screenLimits: ScreenLimit[] = limits.map((l, i) => {
    const id = limitIds[i];
    const mark = placed[claims.length + i];
    return {
      id,
      sourceId: l.id,
      text: l.text,
      tag: limitTag(l),
      range: mark ? null : "Whole chart",
      status: limitStatus(l, state),
      mark,
      areas: mark && limitAnchors[i] ? [limitAnchors[i]!] : [],
      markDescription: mark ? `Limit ${id}` : `Limit ${id} covers the whole chart`,
    };
  });

  const [headline, subheading] = splitFirstSentence(reading.headline);
  return {
    ok: true,
    screen: {
      image,
      alt: chartAlt(chart),
      overline: overline(chart),
      headline,
      subheading,
      claims: screenClaims,
      limits: screenLimits,
    },
    warnings,
    placementNotes,
  };
}

// ── The questions ───────────────────────────────────────────────────────────

/**
 * One question as the questions page shows it (2026-11-22, docs/decisions/reading.md, "The
 * spotlight question"): the stepper's label, the heading, the region the spotlight marks, and
 * the choices with the best guess first. The contract's order is kept: questions come ordered
 * by how many claims their answer changes.
 */
export type ScreenQuestion = {
  /** The contract's id ("q-line-axis"), the key its answer goes under in Answers. */
  id: string;
  /** "Question 1", "Question 2"… */
  label: string;
  prompt: string;
  spotlight: Region;
  /** Best guess first, then the rest in the contract's order. */
  choices: { id: string; label: string }[];
  bestGuess: { id: string; label: string };
};

/** The questions a reading asks, ready for the questions page. None for any other path. */
export function toQuestionScreens(reading: Reading): ScreenQuestion[] {
  if (reading.path !== "read") return [];
  return reading.questions.map((q, i) => {
    const best = q.choices.find((c) => c.id === q.bestGuessChoiceId);
    if (!best) throw new Error(`Question ${q.id} has no choice ${q.bestGuessChoiceId}, its best guess`);
    return {
      id: q.id,
      label: `Question ${i + 1}`,
      prompt: q.prompt,
      spotlight: q.spotlight,
      choices: [best, ...q.choices.filter((c) => c !== best)].map((c) => ({ id: c.id, label: c.label })),
      bestGuess: { id: best.id, label: best.label },
    };
  });
}

// ── Tags ────────────────────────────────────────────────────────────────────

const CLAIM_TAG: Record<Claim["basis"], ClaimTagKind> = {
  read: "read-off-chart",
  calculated: "calculated",
  interpretation: "interpretation",
};

/**
 * A limit's kind to its tag. Nothing maps to "gap-in-data": data caveats are mostly about
 * definitions and scope, so they're Missing context (gaps.md, "Gap in data has no source").
 */
const LIMIT_TAG: Record<Exclude<Limit["kind"], "trap">, LimitTagKind> = {
  missing_units: "missing-context",
  missing_time_range: "missing-context",
  causation: "missing-context",
  data_caveat: "missing-context",
  assumption: "unchecked-value",
  unreadable: "unchecked-value",
};

export function limitTag(l: Pick<Limit, "kind" | "trap">): LimitTagKind {
  if (l.kind !== "trap") return LIMIT_TAG[l.kind];
  // Missing units or a missing axis is context the chart leaves out; every other trap is
  // about how an axis or a stack is drawn.
  return l.trap === "missing_axis_or_units" ? "missing-context" : "misleading-axis";
}

// ── Statuses ────────────────────────────────────────────────────────────────

type QuestionState = { kind: "open" } | { kind: "skipped" } | { kind: "confirmed"; label: string };

/** "Assumes the axis starts at 0." → "assumes the axis starts at 0", for a chip after "Unconfirmed: ". */
export function chipWords(text: string): string {
  const t = text.trim().replace(/(?<!\.)\.$/, "");
  // Lowercase the first letter only for a common opening word ("The" → "the"). A name
  // ("Amazon", "UK") can't be told from an ordinary word by its letters, so when unsure the
  // capital stays: a stray capital is a smaller slip than "amazon". The list covers every
  // opening word of an assumption in the eval runs of 2026-11-15.
  const first = /^[A-Za-z]+/.exec(t)?.[0] ?? "";
  return OPENING_WORDS.has(first) ? first.toLowerCase() + t.slice(first.length) : t;
}

const OPENING_WORDS = new Set(
  [
    "A", "An", "The", "This", "These", "That", "Those", "It", "Its", "They", "Each", "Every",
    "All", "Both", "Most", "Some", "Only", "No", "If", "Without", "Assumes", "Assumed",
    "Assuming", "Mixes", "Line", "Lines", "Bar", "Bars", "Value", "Values", "Point", "Points",
  ],
);

function claimStatus(c: Claim, state: (id: string) => QuestionState): ScreenStatus | null {
  const states = c.dependsOnQuestionIds.map(state);
  if (states.some((s) => s.kind === "open")) return { kind: "question" };
  if (c.status === "unreadable") return { kind: "unreadable" };
  const confirmed = states.filter((s) => s.kind === "confirmed");
  if (states.length > 0 && confirmed.length === states.length) {
    return { kind: "confirmed", words: `Confirmed: ${chipWords(confirmed[0].label)}` };
  }
  // No question, or one was skipped: the contract's own status stands.
  if (c.status === "unconfirmed") {
    return c.assumption
      ? { kind: "unconfirmed", words: `Unconfirmed: ${chipWords(c.assumption)}` }
      : { kind: "unconfirmed" };
  }
  return null;
}

function limitStatus(l: Limit, state: (id: string) => QuestionState): ScreenStatus | null {
  if (!l.questionId) return null;
  const s = state(l.questionId);
  if (s.kind === "open") return { kind: "question" };
  if (s.kind === "confirmed") return { kind: "confirmed", words: `Confirmed: ${chipWords(s.label)}` };
  // A limit has no status of its own in the contract, so a skipped question leaves none.
  return null;
}

// ── The overline and the alt text ───────────────────────────────────────────

const TYPE_NAME: Record<Chart["type"], string> = {
  line: "line chart",
  bar: "bar chart",
  area: "area chart",
  donut: "donut chart",
  histogram: "histogram",
  scatter: "scatter plot",
};

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

function chartKind(chart: Chart): string {
  const has = (t: string) => chart.traps.some((x) => x.type === t);
  const words = [
    chart.stacked || has("stacked") ? "stacked" : null,
    has("dual_axes") ? "dual-axis" : null,
    has("log_scale") ? "log-scale" : null,
    TYPE_NAME[chart.type],
  ].filter(Boolean);
  return capitalize(words.join(" "));
}

/**
 * "Dual-axis bar chart · 2019 to mid-2025". A word joiner (U+2060) follows each hyphen in
 * the time range, so "mid-2025" never breaks there (decisions/reading.md, 2026-11-17).
 */
export function overline(chart: Chart): string {
  const kind = chartKind(chart);
  if (!chart.timeRange) return kind;
  return `${kind} · ${chart.timeRange.replace(/-(?=\S)/g, "-⁠")}`;
}

/** The chart described from what was read: its kind and title, each series, its time range. */
export function chartAlt(chart: Chart): string {
  const sentences = [chart.title ? `${chartKind(chart)} titled ${chart.title}.` : `${chartKind(chart)}.`];
  const twoAxes = chart.axes.filter((a) => a.id !== "x" && a.shown).length > 1;
  for (const s of chart.series) {
    const parts = [s.name ?? "An unnamed series"];
    if (s.color) parts.push(s.color);
    const axis = chart.axes.find((a) => a.id === s.axis && a.shown);
    if (axis) {
      const span =
        axis.ticks.length > 1
          ? `, ${axis.ticks[0]} to ${axis.ticks[axis.ticks.length - 1]}${axis.unit ? ` ${axis.unit}` : ""}`
          : "";
      parts.push(`${twoAxes ? `on the ${axis.side} axis` : "against the axis"}${span}`);
    }
    sentences.push(`${parts.join(", ")}.`);
  }
  if (chart.timeRange) sentences.push(`${capitalize(chart.timeRange)}.`);
  return sentences.join(" ");
}

// ── Marks ───────────────────────────────────────────────────────────────────

/** Where a limit points: its trap's first evidence region, else its question's spotlight. */
export function limitAnchor(l: Limit, chart: Chart, questions: Question[]): Region | null {
  if (l.trap) {
    const traps = chart.traps.filter((t) => t.type === l.trap && t.evidence.length > 0);
    // Two traps of one type (a truncated left and right axis, say): take the one the
    // limit's question is about.
    const trap = traps.find((t) => l.questionId && t.questionId === l.questionId) ?? traps[0];
    if (trap) return trap.evidence[0];
  }
  if (l.questionId) {
    const q = questions.find((x) => x.id === l.questionId);
    if (q) return q.spotlight;
  }
  return null;
}

/**
 * Marks are checked where they're most crowded: a 320px window, where the chart is 288px
 * wide and a mark is still 26px (decisions/reading.md, "Marks sit beside what they point
 * at, never on it").
 */
export const MARK_LAYOUT = {
  chartWidth: 288,
  markSize: 26,
  /** Between a mark's edge and the region it points at, as on the hand-placed ferry marks. */
  gap: 2,
  /** Center to center. */
  minApart: 44,
  /** Center to center, between marks of a tight cluster: claims whose regions are closer together
   *  than a mark is wide (the Pew watchdog's 2026 line ends), and only where 44px can't seat each
   *  beside its own region and nearer it than any other claim's. Their 44px touch areas overlap
   *  (2026-11-28, Adi; decisions/reading.md). */
  clusterApart: 28,
} as const;

type Px = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

/**
 * Places one mark per anchor: just above its region, or just below when there's no room
 * above, centered on it. A mark too close to one placed before it moves to the nearest
 * spot that's 44px from every other mark and off its own region. Null anchors get no mark.
 *
 * With `avoid` (the chart's printed text, 2026-11-26): the same order of spots, but a mark
 * never covers the header and stays beside its region (its edge within one radius of it),
 * taking the first such spot that covers no other text; if none is free, the one that covers
 * least, noted in `placementNotes`. Only when nothing beside it is free of the header and 44px
 * from the other marks does it reach further, a radius at a time, noted too. Without
 * `avoid`, placement is exactly as before.
 */
export function placeMarks(
  anchors: (Region | null)[],
  image: ChartImage,
  labels: string[],
  warnings: string[],
  avoid?: MarkAvoid,
  placementNotes?: string[],
  /** Every evidence region of each claim, in the order of the first anchors: a mark keeps off the
   *  other claims' regions. Without it, the claims' anchors alone. */
  claimAreas?: Region[][],
  /** Per anchor: whether its mark prefers a spot inside its region (a stacked bar's segment). */
  insideRegion?: boolean[],
): (Point | null)[] {
  if (avoid)
    return placeMarksAvoiding(anchors, image, labels, warnings, avoid, placementNotes ?? [], claimAreas ?? anchors.map((a) => (a ? [a] : [])), insideRegion ?? []);
  const W = MARK_LAYOUT.chartWidth;
  const H = (W * image.height) / image.width;
  const r = MARK_LAYOUT.markSize / 2;
  const off = r + MARK_LAYOUT.gap;
  const inside = (p: Px) => p.x >= r && p.x <= W - r && p.y >= r && p.y <= H - r;
  const clampX = (x: number) => Math.min(Math.max(x, r), W - r);
  const clampY = (y: number) => Math.min(Math.max(y, r), H - r);
  const placed: Px[] = [];

  return anchors.map((region, i) => {
    if (!region) return null;
    const box: Box = { x: region.x * W, y: region.y * H, width: region.width * W, height: region.height * H };
    const cx = clampX(box.x + box.width / 2);
        const above = { x: cx, y: box.y - off };
    const below = { x: cx, y: box.y + box.height + off };
    const preferred = inside(above) ? above : inside(below) ? below : { x: cx, y: clampY(above.y) };

    const offRegion = (p: Px) => distanceToBox(p, box) >= r;
    const apart = (p: Px) => placed.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= MARK_LAYOUT.minApart - 1e-6);
    const candidates = [preferred, above, below, ...spiral(preferred, Math.max(W, H))].filter(inside);

    let spot = candidates.find((p) => offRegion(p) && apart(p));
    if (!spot) {
      spot = candidates.find(apart);
      if (spot) warnings.push(`mark ${labels[i]}: no room beside its region; it sits on it`);
    }
    if (!spot) {
      spot = candidates.reduce((best, p) => (nearest(p, placed) > nearest(best, placed) ? p : best), preferred);
      warnings.push(
        `mark ${labels[i]}: no spot ${MARK_LAYOUT.minApart} pixels from the others in a 320-pixel window; ${nearest(spot, placed).toFixed(0)} pixels from the nearest`,
      );
    }
    placed.push(spot);
    return { x: round(spot.x / W), y: round(spot.y / H) };
  });
}

// How much of a mark (a disc of radius r at p) the boxes cover, as a share of the disc's area,
// sampled on a 9 × 9 grid over the disc. An edge that only touches covers nothing.
function coverage(p: Px, r: number, boxes: Box[]): number {
  if (!boxes.some((b) => distanceToBox(p, b) < r)) return 0;
  let inDisc = 0;
  let hit = 0;
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const q = { x: p.x - r + (2 * r * (i + 0.5)) / 9, y: p.y - r + (2 * r * (j + 0.5)) / 9 };
      if (Math.hypot(q.x - p.x, q.y - p.y) > r) continue;
      inDisc++;
      if (boxes.some((b) => q.x >= b.x && q.x <= b.x + b.width && q.y >= b.y && q.y <= b.y + b.height)) hit++;
    }
  }
  return hit / inDisc;
}

// The most of any one printed item (a text box) a mark at p hides, as a share of that item, sampled
// on a 6 × 6 grid over each box: a small number hidden whole counts as much as a long label would.
function hidden(p: Px, r: number, boxes: Box[]): number {
  let most = 0;
  for (const b of boxes) {
    if (distanceToBox(p, b) >= r) continue;
    let hit = 0;
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const q = { x: b.x + (b.width * (i + 0.5)) / 6, y: b.y + (b.height * (j + 0.5)) / 6 };
        if (Math.hypot(q.x - p.x, q.y - p.y) < r) hit++;
      }
    most = Math.max(most, hit / 36);
  }
  return most;
}

function placeMarksAvoiding(
  anchors: (Region | null)[],
  image: ChartImage,
  labels: string[],
  warnings: string[],
  avoid: MarkAvoid,
  placementNotes: string[],
  claimAreas: Region[][],
  insideRegion: boolean[],
): (Point | null)[] {
  const W = MARK_LAYOUT.chartWidth;
  const H = (W * image.height) / image.width;
  const r = MARK_LAYOUT.markSize / 2;
  const off = r + MARK_LAYOUT.gap;
  const toBox = (g: Region): Box => ({ x: g.x * W, y: g.y * H, width: g.width * W, height: g.height * H });
  const header = avoid.header.map(toBox);
  const text = avoid.text.map(toBox);
  const inside = (p: Px) => p.x >= r && p.x <= W - r && p.y >= r && p.y <= H - r;
  const clampX = (x: number) => Math.min(Math.max(x, r), W - r);
  const clampY = (y: number) => Math.min(Math.max(y, r), H - r);
  const clearOfHeader = (p: Px) => !header.some((b) => distanceToBox(p, b) < r);
  // One placement's state: the marks placed so far, its notes and its warnings.
  let placed: Px[] = [];
  let notes: string[] = [];
  let warns: string[] = [];

  // A stacked bar's segment claims go first, narrowest first: a narrow segment has the fewest spots
  // inside it, and a wider one's mark could take the room it needs. Everything else in order.
  const area = (g: Region | null) => (g ? g.width * g.height : Infinity);
  const order = anchors
    .map((_, i) => i)
    .sort((a, b) => Number(!insideRegion[a]) - Number(!insideRegion[b]) || (insideRegion[a] ? area(anchors[a]) - area(anchors[b]) : 0) || a - b);
  type Attempt = { result: (Point | null)[]; notes: string[]; warns: string[] };
  const attempts = (): Attempt => {
    placed = [];
    notes = [];
    warns = [];
    const result: (Point | null)[] = anchors.map(() => null);
    // A tight cluster seated as one goes first, where seatCluster put it; the rest keep 44px from it.
    for (const [i, p] of seats) {
      placed.push(p);
      result[i] = { x: round(p.x / W), y: round(p.y / H) };
    }
    for (const i of order) if (!seats.has(i)) result[i] = place(anchors[i], i);
    return { result, notes, warns };
  };

  // Tight clusters (2026-11-28, Adi): claims whose regions are closer together than a mark is wide.
  // 44px apart can leave no spot beside each (the Pew watchdog's three 2026 line ends, 10 and 7.5px
  // apart, take four marks). Everything is placed at 44px first. Where a claim's mark isn't beside
  // its own region and no 44px arrangement of it and its close neighbours seats each beside its own
  // region and nearer it than any other claim's, they're seated together clusterApart from each
  // other (44px from every other mark), held to exactly that.
  const claimCount = claimAreas.length;
  const tightWith: Set<number>[] = anchors.map(() => new Set());
  for (let i = 0; i < claimCount; i++)
    for (let j = i + 1; j < claimCount; j++) {
      const a = anchors[i];
      const b = anchors[j];
      if (a && b && boxGap(toBox(a), toBox(b)) < MARK_LAYOUT.markSize) {
        tightWith[i].add(j);
        tightWith[j].add(i);
      }
    }
  // Beside one of its own regions (a claim about two line ends may sit by either): its center
  // within a radius, the gap and a radius of it, as the nine-chart test measures.
  const ownDistance = (i: number, p: Px) => Math.min(...[anchors[i]!, ...(claimAreas[i] ?? [])].map((g) => distanceToBox(p, toBox(g))));
  const beside = (i: number, mark: Point | null) => !anchors[i] || !mark || ownDistance(i, { x: mark.x * W, y: mark.y * H }) <= off + r + 0.5;
  let seats = new Map<number, Px>();
  let best = attempts();
  // A cluster: a mark that isn't beside its own region at 44px, and the claims whose regions are
  // within a mark's width of the one it points at.
  const unseated = [...tightWith.keys()].filter((i) => tightWith[i].size > 0 && !beside(i, best.result[i])).map((i) => [i, ...tightWith[i]]);
  // Only where 44px can't seat the cluster: one 44px can is left as placed (OWID poverty's claims
  // 1, 3 and 7, 2026-11-28: a better 44px arrangement exists, but finding it isn't this rule).
  const members = [...new Set(unseated.flat())];
  if (unseated.length > 0 && seatCluster(members, MARK_LAYOUT.minApart).size === 0) {
    seats = seatCluster(members, MARK_LAYOUT.clusterApart);
    if (seats.size > 0) {
      const tight = attempts();
      // Kept only if the rest still place without warnings and fewer claims' marks are off their
      // regions than at 44px.
      const offRegion = (a: Attempt) => a.result.slice(0, claimCount).filter((m, i) => !beside(i, m)).length;
      if (tight.warns.length === 0 && offRegion(tight) < offRegion(best)) best = tight;
      else seats = new Map();
    }
  }
  placementNotes.push(...best.notes);
  warnings.push(...best.warns);
  return best.result;

  // Every arrangement of a cluster's marks on a 1px grid round their regions: each inside the chart,
  // off the header and the other claims' regions, beside one of its own regions and nearer it than
  // any other claim's, and clusterApart from the rest of the cluster. Of those, the one covering the
  // least printed text, then nearest its regions. Empty when there's none: the cluster is then
  // placed a mark at a time like the rest.
  function seatCluster(members: number[], apart: number): Map<number, Px> {
    const spotsOf = (i: number): { p: Px; cost: number; near: number }[] => {
      const boxes = [anchors[i]!, ...(claimAreas[i] ?? [])].map(toBox);
      const x0 = Math.min(...boxes.map((b) => b.x)) - off - r;
      const x1 = Math.max(...boxes.map((b) => b.x + b.width)) + off + r;
      const y0 = Math.min(...boxes.map((b) => b.y)) - off - r;
      const y1 = Math.max(...boxes.map((b) => b.y + b.height)) + off + r;
      const foreign = foreignOf(i);
      const out: { p: Px; cost: number; near: number }[] = [];
      for (let x = Math.ceil(x0); x <= x1; x += 1)
        for (let y = Math.ceil(y0); y <= y1; y += 1) {
          const p = { x, y };
          if (!inside(p) || !clearOfHeader(p) || !foreign.every((b) => distanceToBox(p, b) >= r)) continue;
          const own = ownDistance(i, p);
          if (own > off + r + 0.5 || !foreign.every((b) => own < distanceToBox(p, b))) continue;
          out.push({ p, cost: coverage(p, r, text), near: own });
        }
      return out.sort((a, b) => a.cost - b.cost || a.near - b.near);
    };
    const pools = members.map((i) => ({ i, spots: spotsOf(i) })).sort((a, b) => a.spots.length - b.spots.length);
    let bestSeats: Map<number, Px> = new Map();
    let bestScore = Infinity;
    const chosen: { i: number; p: Px }[] = [];
    const walk = (k: number, score: number) => {
      if (score >= bestScore) return;
      if (k === pools.length) {
        bestScore = score;
        bestSeats = new Map(chosen.map((c) => [c.i, c.p]));
        return;
      }
      for (const s of pools[k].spots)
        if (chosen.every((c) => Math.hypot(c.p.x - s.p.x, c.p.y - s.p.y) >= apart - 1e-6)) {
          chosen.push({ i: pools[k].i, p: s.p });
          // Printed text covered counts first; distance from its regions breaks ties.
          walk(k + 1, score + s.cost * 1000 + s.near);
          chosen.pop();
        }
    };
    walk(0, 0);
    return bestSeats;
  }

  // Every region of every other claim, unless it overlaps one of this note's own.
  function foreignOf(i: number): Box[] {
    const overlaps = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    const own = [toBox(anchors[i]!), ...(claimAreas[i] ?? []).map(toBox)];
    return claimAreas.flatMap((areas, j) => (j === i ? [] : areas.map(toBox))).filter((b) => !own.some((o) => overlaps(b, o)));
  }

  function place(region: Region | null, i: number): Point | null {
    if (!region) return null;
    const box: Box = { x: region.x * W, y: region.y * H, width: region.width * W, height: region.height * H };
    const cx = clampX(box.x + box.width / 2);
    const above = { x: cx, y: box.y - off };
    const below = { x: cx, y: box.y + box.height + off };
    const preferred = inside(above) ? above : inside(below) ? below : { x: cx, y: clampY(above.y) };

    const offRegion = (p: Px) => distanceToBox(p, box) >= r;
    const apart = (p: Px) => placed.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= MARK_LAYOUT.minApart - 1e-6);
    // The spiral's points thin out as it widens (15° apart), so a 4px grid round the region, out to
    // a few radii, fills in the spots near it that the spiral steps over.
    const grid: Px[] = [];
    for (let gx = box.x - off - 4 * r; gx <= box.x + box.width + off + 4 * r; gx += 4)
      for (let gy = box.y - off - 4 * r; gy <= box.y + box.height + off + 4 * r; gy += 4) grid.push({ x: gx, y: gy });
    grid.sort((p, q) => distanceToBox(p, box) - distanceToBox(q, box));
    const candidates = [preferred, above, below, ...spiral(preferred, Math.max(W, H)), ...grid].filter((p) => inside(p) && clearOfHeader(p));
    // Another claim's region that doesn't overlap this one's: a mark never sits on it (2026-11-28).
    // On stacked rows the gap between them is narrower than a mark, so "just below" one row was the
    // next row's bar, and the marks read a row out. Limits' regions aren't kept clear: one is often
    // a whole axis or the whole plot.
    // Every region of every other claim counts (a claim about two rows covers both), unless it
    // overlaps one of this note's own.
    const foreign = foreignOf(i);
    const clearOfOthers = (p: Px) => foreign.every((b) => distanceToBox(p, b) >= r);
    const clearOfText = (p: Px) => coverage(p, r, text) === 0;
    // Nearer its own region than any other claim's, so it can't read as theirs. A region closer to
    // its own than a mark is wide (two line ends a few pixels apart) can't be told apart by where a
    // mark sits, so it isn't compared.
    const rivals = foreign.filter((b) => boxGap(b, box) >= MARK_LAYOUT.markSize);
    const mine = (p: Px) => rivals.every((b) => distanceToBox(p, box) < distanceToBox(p, b));

    // Within reach of its region (the mark's edge within one radius of it), widening a radius at a
    // time only when nothing there will do. A spot must be off the header, 44px from the other marks
    // and off the other claims' regions. Best: beside its region on clear ground; then on its own
    // region on clear ground (2026-11-28: on what it describes rather than on printed text or the
    // next row); then whichever covers the least printed text, beside before on. Twice over the
    // reaches: first only spots nearer its own region than any other claim's, then any.
    const pick = (ok: Px[], reach: number): Px => {
      let found = ok.find((p) => offRegion(p) && clearOfText(p)) ?? ok.find(clearOfText);
      if (!found) {
        const pool = ok.some(offRegion) ? ok.filter(offRegion) : ok;
        found = pool.reduce((best, p) => (coverage(p, r, text) < coverage(best, r, text) ? p : best), pool[0]);
        notes.push(`mark ${labels[i]}: covers ${Math.round(coverage(found, r, text) * 100)}% of its area in printed text (no spot beside or on its region is clear)`);
      }
      if (!offRegion(found)) notes.push(`mark ${labels[i]}: sits on its region (nothing beside it is clear of printed text and the other claims' regions)`);
      if (reach > off + r) notes.push(`mark ${labels[i]}: sits ${Math.round(distanceToBox(found, box) - r)} pixels off its region (nothing nearer is clear of the header, the other claims' regions and the other marks)`);
      return found;
    };
    let spot: Px | undefined;
    // A stacked bar's segment: inside it, on clear ground, nearest its middle line; else inside it,
    // covering the least printed text (a segment narrower than a mark and its printed value).
    if (insideRegion[i]) {
      const cx0 = box.x + box.width / 2;
      const cy0 = box.y + box.height / 2;
      const within = candidates
        .filter((p) => distanceToBox(p, box) === 0 && apart(p) && clearOfOthers(p))
        .sort((p, q) => Math.abs(p.y - cy0) - Math.abs(q.y - cy0) || Math.abs(p.x - cx0) - Math.abs(q.x - cx0));
      if (within.length > 0) {
        spot = within.find(clearOfText);
        if (!spot) {
          // Narrower than a mark and its printed value: inside it, or just touching its edge, hiding
          // as little of any one printed item (its value, a row label) as it can.
          // Never past a side another region continues beyond (the next segment, the next row):
          // just past the 12's right edge is the 21.
          const all = claimAreas.flat().map(toBox).filter((b) => b.x !== box.x || b.y !== box.y || b.width !== box.width || b.height !== box.height);
          const across = (b: Box) => b.y < box.y + box.height && box.y < b.y + b.height;
          const along = (b: Box) => b.x < box.x + box.width && box.x < b.x + b.width;
          const blocked = {
            right: all.some((b) => across(b) && b.x + b.width > box.x + box.width),
            left: all.some((b) => across(b) && b.x < box.x),
            down: all.some((b) => along(b) && b.y + b.height > box.y + box.height),
            up: all.some((b) => along(b) && b.y < box.y),
          };
          const notPast = (p: Px) =>
            (!blocked.right || p.x <= box.x + box.width) &&
            (!blocked.left || p.x >= box.x) &&
            (!blocked.down || p.y <= box.y + box.height) &&
            (!blocked.up || p.y >= box.y);
          const touching = candidates.filter((p) => {
            const d = distanceToBox(p, box);
            return d > 0 && d <= r && notPast(p) && apart(p) && clearOfOthers(p);
          });
          // Of the spots that hide about as little as the best (within 20 points), the one most in
          // line with the segment's middle, so it reads as the segment's and not its neighbour's.
          const pool = [...within, ...touching];
          const least = Math.min(...pool.map((p) => hidden(p, r, text)));
          const midX = box.x + box.width / 2;
          const midY = box.y + box.height / 2;
          spot = pool
            .filter((p) => hidden(p, r, text) <= least + 0.2)
            .reduce((best, p) => (Math.min(Math.abs(p.x - midX), Math.abs(p.y - midY)) < Math.min(Math.abs(best.x - midX), Math.abs(best.y - midY)) ? p : best));
          notes.push(
            `mark ${labels[i]}: ${distanceToBox(spot, box) > 0 ? "touches its segment's edge" : "sits in its segment"}, hiding ${Math.round(hidden(spot, r, text) * 100)}% of a printed item (the segment is narrower than a mark and its printed value)`,
          );
        }
      }
    }
    for (const own of [true, false])
      for (let reach = off + r; !spot && reach <= Math.max(W, H); reach += r) {
        const ok = candidates.filter((p) => apart(p) && clearOfOthers(p) && distanceToBox(p, box) <= reach && (!own || mine(p)));
        if (ok.length > 0) spot = pick(ok, reach);
      }
    if (!spot) {
      spot = candidates.find(apart);
      if (spot) warns.push(`mark ${labels[i]}: no room beside its region; it sits on it`);
    }
    if (!spot) {
      const pool = candidates.length > 0 ? candidates : [preferred];
      spot = pool.reduce((best, p) => (nearest(p, placed) > nearest(best, placed) ? p : best), pool[0]);
      warns.push(
        `mark ${labels[i]}: no spot ${MARK_LAYOUT.minApart} pixels from the others in a 320-pixel window; ${nearest(spot, placed).toFixed(0)} pixels from the nearest`,
      );
    }
    placed.push(spot);
    return { x: round(spot.x / W), y: round(spot.y / H) };
  }
}

function* spiral(from: Px, max: number): Generator<Px> {
  for (let radius = 4; radius <= max; radius += 4) {
    // Straight up first, then 15° either way, 30° either way… round to straight down, so a
    // nudge stays as close to "above" as it can.
    for (let k = 0; k < 24; k++) {
      const turn = (k % 2 === 1 ? 1 : -1) * Math.ceil(k / 2) * 15;
      const a = (turn - 90) * (Math.PI / 180);
      yield { x: from.x + radius * Math.cos(a), y: from.y + radius * Math.sin(a) };
    }
  }
}

/** The gap between two boxes, 0 where they touch or overlap. */
function boxGap(a: Box, b: Box): number {
  return Math.hypot(Math.max(a.x - (b.x + b.width), 0, b.x - (a.x + a.width)), Math.max(a.y - (b.y + b.height), 0, b.y - (a.y + a.height)));
}

function distanceToBox(p: Px, b: Box): number {
  const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.width));
  const dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.height));
  return Math.hypot(dx, dy);
}

const nearest = (p: Px, others: Px[]) =>
  others.reduce((m, q) => Math.min(m, Math.hypot(p.x - q.x, p.y - q.y)), Number.POSITIVE_INFINITY);

const round = (n: number) => Math.round(n * 10000) / 10000;
