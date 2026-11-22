"use client";
// PROTOTYPE (2026-11-22): /proto/spotlight, the parts every variant shares. Delete
// src/app/proto with the prototype.
//
// - useFlow: the answers, the open question, and the answers toReadingScreen gets.
// - useSpot: the chart's measured size and the spotlight's region, gliding between questions
//   (instant under reduced motion). Ring and popover read the same animated rect, so they
//   move together.
// - SpotSvg: the three ways of marking the region (ring, cutout, brackets).
// - Choices: one-tap choices and Skip. Tab and the arrow keys move between them, Enter picks,
//   Escape skips. Focus lands on the best guess when a question opens.
// - Shell: the reading screen of /test-screen, with slots for each variant.
import type { StaticImageData } from "next/image";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  ActionBar,
  Button,
  ChartFigure,
  ChartMark,
  Link,
  MarkPairs,
  NavBar,
  NoteColumns,
  NoteItem,
  NoteList,
  NoteMeta,
  NoteRange,
  NoteText,
  Overline,
  ReadingHeader,
  SectionHeader,
  StatusChip,
  Tag,
  useMarkPair,
} from "@/components/ui";
import type { Question, Region } from "@/lib/reading/contract";
import {
  type Answer,
  type Answers,
  type ReadingScreen,
  type ScreenClaim,
  type ScreenLimit,
  toReadingScreen,
} from "@/lib/reading/screen";
import { STAND_IN_ID, affectedNotes, protoReading } from "./reading";

// ── Motion ──────────────────────────────────────────────────────────────────

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** The glide: 320ms, ease-in-out (something already on screen moving to a new place). */
export const GLIDE_MS = 320;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ── The flow ────────────────────────────────────────────────────────────────

export type Flow = ReturnType<typeof useFlow>;

export function useFlow(image: StaticImageData) {
  const questions = protoReading.questions;
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [last, setLast] = useState<{ questionId: string; answer: Answer } | null>(null);
  const index = questions.findIndex((q) => !(q.id in answers));
  const question: Question | null = index === -1 ? null : questions[index];
  const answeredCount = Object.keys(answers).length;

  // A choice other than the best guess would change the claims' values, which only a re-read
  // can do (gaps.md 26). The prototype keeps those notes on the best guess, unconfirmed, as
  // if skipped, and says so on the page.
  const offGuess = questions.filter((q) => {
    const a = answers[q.id];
    return a && a !== "skipped" && a.choiceId !== q.bestGuessChoiceId;
  });
  const screenAnswers: Answers = Object.fromEntries(
    Object.entries(answers).map(([id, a]) => [id, offGuess.some((q) => q.id === id) ? "skipped" : a]),
  );
  const result = toReadingScreen(protoReading, { image, answers: screenAnswers });
  if (!result.ok) throw new Error(result.message);

  const answer = useCallback(
    (a: Answer) => {
      if (!question) return;
      setAnswers((p) => ({ ...p, [question.id]: a }));
      setLast({ questionId: question.id, answer: a });
    },
    [question],
  );

  return {
    questions,
    question,
    index,
    total: questions.length,
    answers,
    answeredCount,
    done: question === null,
    screen: result.screen,
    offGuess,
    last,
    pick: (choiceId: string) => answer({ choiceId }),
    skip: () => answer("skipped"),
  };
}

/** What the live region says after an answer, and what a receipt shows. */
export function outcome(q: Question, a: Answer): { kind: "confirmed" | "unconfirmed"; words: string } {
  if (a === "skipped") return { kind: "unconfirmed", words: `skipped, so the reading assumes: ${bestGuess(q).label}` };
  if (a.choiceId !== q.bestGuessChoiceId)
    return { kind: "unconfirmed", words: `${label(q, a.choiceId)} needs a re-read, which isn't built yet` };
  return { kind: "confirmed", words: label(q, a.choiceId) };
}
export const bestGuess = (q: Question) => q.choices.find((c) => c.id === q.bestGuessChoiceId)!;
const label = (q: Question, id: string) => q.choices.find((c) => c.id === id)!.label;

/** The notes an answer changed, as screen ids ("B", "1"). */
export function changedNoteIds(screen: ReadingScreen, questionId: string): string[] {
  const ids = affectedNotes(protoReading, questionId);
  return [...screen.claims, ...screen.limits].filter((n) => ids.includes(n.sourceId)).map((n) => n.id);
}

// ── The spotlight's geometry ────────────────────────────────────────────────

export type Size = { w: number; h: number };
export type Rect = { x: number; y: number; w: number; h: number };

/** Measures the chart (the element the callback ref lands on) and glides the region. */
export function useSpot(target: Region | null) {
  const [size, setSize] = useState<Size | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const measure = useCallback((el: HTMLElement | SVGSVGElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    observer.current.observe(el);
  }, []);

  const reduced = useReducedMotion();
  const [region, setRegion] = useState<Region | null>(target);
  const [gliding, setGliding] = useState(false);
  const current = useRef<Region | null>(target);
  const key = target ? `${target.x},${target.y},${target.width},${target.height}` : "none";

  useEffect(() => {
    const from = current.current;
    if (!target || !from || reduced) {
      current.current = target;
      setRegion(target);
      return;
    }
    if (from.x === target.x && from.y === target.y && from.width === target.width && from.height === target.height) return;
    let raf = 0;
    const start = performance.now();
    setGliding(true);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS);
      const e = easeInOutCubic(t);
      const r = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        width: from.width + (target.width - from.width) * e,
        height: from.height + (target.height - from.height) * e,
      };
      current.current = r;
      setRegion(r);
      if (t < 1) raf = requestAnimationFrame(step);
      else setGliding(false);
    };
    raf = requestAnimationFrame(step);
    // Interrupted (a fast second answer): the next glide starts from where this one got to.
    return () => {
      cancelAnimationFrame(raf);
      setGliding(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);

  const rect: Rect | null =
    size && region ? { x: region.x * size.w, y: region.y * size.h, w: region.width * size.w, h: region.height * size.h } : null;
  return { measure, size, rect, gliding };
}

const pad = (r: Rect, p: number): Rect => ({ x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p });

function roundedRectPath({ x, y, w, h }: Rect, rad: number) {
  const r = Math.min(rad, w / 2, h / 2);
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
}

function bracketsPath({ x, y, w, h }: Rect, arm: number) {
  const a = Math.min(arm, w / 2, h / 2);
  const r = x + w;
  const b = y + h;
  return [
    `M${x},${y + a} V${y} H${x + a}`,
    `M${r - a},${y} H${r} V${y + a}`,
    `M${r},${b - a} V${b} H${r - a}`,
    `M${x + a},${b} H${x} V${b - a}`,
  ].join(" ");
}

export type SpotShape = "ring" | "cutout" | "brackets";

/**
 * The spotlight, drawn over the chart image and under the marks. Each shape is a sky line
 * with a white line either side, so it reads over blue bars and white alike, as a mark's
 * focus ring does. The cutout also washes the rest of the chart toward white (60%).
 */
export function SpotSvg({ shape, rect, size, measure }: { shape: SpotShape; rect: Rect | null; size: Size | null; measure: (el: SVGSVGElement | null) => void }) {
  return (
    <svg
      ref={measure}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
    >
      {rect && size ? <SpotShapes shape={shape} rect={rect} size={size} /> : null}
    </svg>
  );
}

function SpotShapes({ shape, rect, size }: { shape: SpotShape; rect: Rect; size: Size }) {
  if (shape === "brackets") {
    const d = bracketsPath(pad(rect, 6), 9);
    return (
      <>
        <path d={d} className="fill-none stroke-mark stroke-6" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} className="proto-spot-stroke fill-none stroke-3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }
  const p = shape === "cutout" ? 6 : 4;
  const ring = roundedRectPath(pad(rect, p), shape === "cutout" ? 8 : 6);
  return (
    <>
      {shape === "cutout" ? (
        <path
          d={`M0,0 H${size.w} V${size.h} H0 Z ${ring}`}
          fillRule="evenodd"
          className="fill-mark opacity-60"
        />
      ) : null}
      <path d={ring} className="fill-none stroke-mark stroke-6" />
      <path d={ring} className="proto-spot-stroke fill-none stroke-2" />
    </>
  );
}

// ── Choices ─────────────────────────────────────────────────────────────────

export type ChoicesLayout = "stack" | "row";

/**
 * The choices, best guess first, then Skip. Arrow keys move focus through all of them
 * (wrapping), Tab does too, Enter picks (a native button), Escape skips. The keys stop here,
 * so the prototype picker doesn't also hear them.
 */
export function Choices({
  question,
  onPick,
  onSkip,
  layout,
  markBestGuess,
}: {
  question: Question;
  onPick: (id: string) => void;
  onSkip: () => void;
  layout: ChoicesLayout;
  /** "label": a "Best guess" line over its button. "none": the variant says it elsewhere. */
  markBestGuess: "label" | "none";
}) {
  const group = useRef<HTMLDivElement>(null);
  const ordered = [bestGuess(question), ...question.choices.filter((c) => c.id !== question.bestGuessChoiceId)];

  // Focus moves into the question as it opens, onto the best guess. preventScroll: the
  // variant decides what scrolls into view.
  useEffect(() => {
    group.current?.querySelector<HTMLButtonElement>("[data-choice]")?.focus({ preventScroll: true });
  }, [question.id]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onSkip();
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const buttons = [...(group.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
  };

  const stack = layout === "stack";
  return (
    <div
      ref={group}
      role="group"
      aria-label="Choices"
      onKeyDown={onKeyDown}
      className={stack ? "flex flex-col gap-inline" : "flex flex-col gap-inline sm:flex-row sm:flex-wrap sm:items-end"}
    >
      {ordered.map((c, i) => (
        <div key={c.id} className="flex flex-col gap-1">
          {i === 0 && markBestGuess === "label" ? (
            <span aria-hidden="true" className="text-label text-ink-muted">
              Best guess
            </span>
          ) : null}
          <Button
            data-choice
            variant="secondary"
            size="action"
            width={stack ? "full" : "full-on-phone"}
            aria-label={i === 0 && markBestGuess === "label" ? `${c.label}, best guess` : undefined}
            onClick={() => onPick(c.id)}
          >
            {c.label}
          </Button>
        </div>
      ))}
      <Button variant="text" size="action" width={stack ? "full" : "full-on-phone"} aria-keyshortcuts="Escape" onClick={onSkip}>
        Skip
      </Button>
    </div>
  );
}

/** "Question 1 of 3", and the stand-in's warning. */
export function QuestionLabel({ flow }: { flow: Flow }) {
  const q = flow.question!;
  return (
    <p className="text-label text-ink-muted">
      Question {flow.index + 1} of {flow.total}
      {q.id === STAND_IN_ID ? " · Stand-in, made up for this prototype" : ""}
    </p>
  );
}

/** Says what each answer did, for screen readers. */
export function Announcer({ flow }: { flow: Flow }) {
  let text = "";
  if (flow.last) {
    const q = flow.questions.find((x) => x.id === flow.last!.questionId)!;
    const o = outcome(q, flow.last.answer);
    const next = flow.done ? "That was the last question. The reading is ready." : `Question ${flow.index + 1} of ${flow.total}.`;
    text = `${o.kind === "confirmed" ? "Confirmed" : "Unconfirmed"}: ${o.words}. ${next}`;
  }
  return (
    <p aria-live="polite" className="sr-only">
      {text}
    </p>
  );
}

// ── Scrolling ───────────────────────────────────────────────────────────────

/** Scrolls the least distance that brings [top, bottom] (viewport px) inside the visible band. */
export function revealBand(top: number, bottom: number, reduced: boolean, visibleBottom = window.innerHeight) {
  const margin = 16;
  let dy = 0;
  if (bottom > visibleBottom - margin) dy = bottom - (visibleBottom - margin);
  if (top - dy < margin) dy = top - margin;
  if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: reduced ? "auto" : "smooth" });
}

// ── The reading shell ───────────────────────────────────────────────────────

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** A chip that fades in when its words change, not on first render. */
function Chip({ status }: { status: NonNullable<ScreenClaim["status"]> }) {
  const words = status.words ?? status.kind;
  const [first] = useState(words);
  return (
    <span key={words} className={words !== first ? "proto-fade-in inline-flex max-w-full" : "inline-flex max-w-full"}>
      <StatusChip kind={status.kind}>{status.words}</StatusChip>
    </span>
  );
}

function Meta({ note }: { note: ScreenClaim | ScreenLimit }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      {note.range ? <NoteRange>{note.range}</NoteRange> : null}
      {note.status ? <Chip status={note.status} /> : null}
      {note.correctable ? (
        <Link href={`#correct-${note.id}`} variant="meta">
          Not right?
        </Link>
      ) : null}
    </NoteMeta>
  );
}

/** Pins one pair while mounted: the Margin variant's "this is what your answer changed". */
export function PinPair({ id }: { id: string }) {
  const pair = useMarkPair(id);
  const latest = useRef(pair);
  useLayoutEffect(() => {
    latest.current = pair;
  });
  // Once per mount, even when React's dev mode runs the effect twice (a toggle twice is no pin).
  const done = useRef(false);
  useEffect(() => {
    if (!done.current && !latest.current.pinned) latest.current.togglePin();
    done.current = true;
    return () => {
      if (latest.current.pinned) latest.current.togglePin();
    };
  }, []);
  return null;
}

export type ShellProps = {
  flow: Flow;
  /** The headline: hidden until the first answer, then in, with this entrance. */
  headlineEntrance: "fade" | "rise";
  /** Whether the chart marks and the notes show before the first answer. */
  reading: "always" | "after-first-answer";
  /** Under the chart image's marks: the spotlight. */
  underMarks: ReactNode;
  /** Over the marks, inside the chart: a popover. */
  overMarks?: ReactNode;
  /** In the chart's column, under the figure. */
  belowChart?: ReactNode;
  /** In the header's column, under the header. */
  besideChart?: ReactNode;
  /** Inside MarkPairs, for PinPair. */
  pairs?: ReactNode;
  /** Space at the bottom of the page for a fixed bar. */
  bottomSpace?: number;
};

export function Shell({ flow, headlineEntrance, reading, underMarks, overMarks, belowChart, besideChart, pairs, bottomSpace }: ShellProps) {
  const { screen } = flow;
  const answered = flow.answeredCount > 0;
  const showReading = reading === "always" || answered;
  const entrance = headlineEntrance === "rise" ? "proto-rise-in" : "proto-fade-in";
  const reduced = useReducedMotion();

  const caption = useMemo(
    () =>
      showReading ? (
        <>
          <span className="pointer-coarse:hidden">Hover or focus a mark or a note to connect them. Click it to pin the pair.</span>
          <span className="hidden pointer-coarse:inline">Tap a mark or a note to connect them. Tap it again to let go.</span>
        </>
      ) : undefined,
    [showReading],
  );

  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      <main className="flex w-full flex-col" style={bottomSpace ? { paddingBottom: bottomSpace } : undefined}>
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
          <MarkPairs>
            {pairs}
            <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
              <div className="flex min-w-0 flex-col">
                {answered ? (
                  <div className={reduced ? undefined : entrance}>
                    <ReadingHeader layout="side" overline={screen.overline} headline={screen.headline} subheading={screen.subheading ?? undefined} />
                  </div>
                ) : (
                  // GAP: what the header holds before the first answer isn't designed. Here,
                  // the overline alone; the headline comes in with the first answer.
                  <Overline>{screen.overline}</Overline>
                )}
                {besideChart}
              </div>
              <div className="flex min-w-0 flex-col">
                <ChartFigure layout="side" image={screen.image} alt={screen.alt} caption={caption}>
                  {underMarks}
                  {showReading ? <Marks screen={screen} /> : null}
                  {overMarks}
                </ChartFigure>
                {flow.offGuess.length > 0 ? (
                  <p className="mt-3 text-caption text-ink-muted">
                    Prototype: a choice other than the best guess needs a re-read (gaps.md 26), which isn’t built. Its notes stay on the best guess, unconfirmed.
                  </p>
                ) : null}
                {belowChart}
              </div>
            </div>
            {showReading ? (
              <div className={reading === "after-first-answer" && !reduced ? "proto-rise-in mt-section" : "mt-section"}>
                <Notes screen={screen} />
              </div>
            ) : null}
          </MarkPairs>
        </div>
        {showReading ? (
          <ActionBar aria-label="Reading actions">
            <Button variant="secondary" size="action" width="full-on-phone">
              Copy reading as image
            </Button>
            <Button variant="text" size="action" width="full-on-phone">
              Read another chart
            </Button>
          </ActionBar>
        ) : null}
      </main>
      <Announcer flow={flow} />
    </>
  );
}

function Marks({ screen }: { screen: ReadingScreen }) {
  return (
    <>
      {screen.claims.map((c) => (
        <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} range={c.span} description={c.markDescription} />
      ))}
      {screen.limits.map((l) =>
        l.mark ? <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} /> : null,
      )}
    </>
  );
}

function Notes({ screen }: { screen: ReadingScreen }) {
  const { claims, limits } = screen;
  return (
    <NoteColumns>
      <section aria-labelledby="shows" className="min-w-0">
        <SectionHeader id="shows" title="What it shows" count={plural(claims.length, "claim")} />
        <NoteList kind="claim" aria-labelledby="shows">
          {claims.map((c) => (
            <NoteItem key={c.id} id={c.id} description={`Show claim ${c.id} on the chart`}>
              <NoteText>{c.text}</NoteText>
              <Meta note={c} />
            </NoteItem>
          ))}
        </NoteList>
      </section>
      <section aria-labelledby="cant" className="min-w-0">
        <SectionHeader id="cant" title="What it can’t tell you" count={plural(limits.length, "limit")} />
        <NoteList kind="limit" aria-labelledby="cant">
          {limits.map((l) => (
            <NoteItem key={l.id} id={l.id} {...(l.mark ? { description: `Show limit ${l.id} on the chart` } : { wholeChart: true as const })}>
              <NoteText>{l.text}</NoteText>
              <Meta note={l} />
            </NoteItem>
          ))}
        </NoteList>
      </section>
    </NoteColumns>
  );
}
