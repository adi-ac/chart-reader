"use client";
// PROTOTYPE (2026-11-23): /proto/paste, the paste screen and the reading step (PRODUCT.md, The
// flow, steps 1 and 2), three directions behind the picker, leading into the questions page
// (Questions.tsx, a copy of /test-questions' flow) or straight to the reading when the read
// asks nothing. No model call: a paste is "read" by a stored reading (page.tsx). Delete
// src/app/proto with the prototype.
//
// The directions:
// - Statement: the words are the screen. Centered under the header row, a display heading and
//   a lede; the whole window is the drop target (a sky ring inside the window while a file is
//   over it). A primary Paste button for phones and the keyboard. After a paste the words fade
//   out and the image fades in, top-aligned, with the progress under it; then the questions
//   page fades in.
// - Slot: the screen is the questions page before its chart arrives. The chart's place is an
//   empty chart (axes and gridlines, no box) where the chart will sit, the question's place
//   holds the invitation, and the stepper's row is held empty. The image lands in the slot and
//   never moves again: the progress sits where the question will, then the stepper, the
//   spotlight and the question fade in around the chart. On a phone the empty chart is a paste
//   field: touch and hold, then Paste.
// - Samples (Adi's pick, 2026-11-23, laid out after a reference he likes): Adi's illustration
//   over a centered heading, "What does this chart say?", centered supporting text, a drop box
//   with Choose file, "Try a sample", and nine charts in a 3 × 3 grid (2 × 4 on tablets and
//   1 × 8 on phones: the ninth is hidden there; page.tsx has the order). Two picker entries:
//   Samples, the drawn charts with invented data (drawn/SPEC.md), and Real samples, the real
//   charts, with the four sources' logos (EIA, BLS, Pew Research Center, Our World in Data)
//   beside "Try a sample". After a choice the image takes the chart's place beside "Reading your chart",
//   as the reading lays it out.
//
// Paste works from anywhere on the page (a document listener), except inside a text field.
// A drop works anywhere in the window. Focus: on load, the page's heading (no ring), so a
// screen reader reads the invitation; during the read, the progress (a status); then the
// questions page takes it, as on /test-questions.
import type { StaticImageData } from "next/image";
import NextImage from "next/image";
import { type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, ChartFigure, Overline, ReadingHeader, Stepper } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { AlertIcon, ArrowLeftIcon } from "@/components/ui/icons";
import type { ChartReading } from "@/lib/reading/contract";
import { toQuestionScreens } from "@/lib/reading/screen";
import { ACCEPT, FORMATS, type Verdict, judgeClipboard, judgeDrag, judgeFile, judgeFiles, judgeSize, measure, readClipboard } from "./intake";
import { Illustration } from "./art/Illustration";
import { SourceLogo, type SourceLogoId } from "./art/SourceLogos";
import { type Enter, Questions } from "./Questions";
import { type ProgressStyle, ReadProgress, STEPS } from "./ReadProgress";

export type Variant = "statement" | "slot" | "samples";

export type Sample = {
  id: string;
  name: string;
  // What the panel says beside the name.
  note: string;
  image: StaticImageData;
  // What the read "returns": its stored reading.
  reading: ChartReading;
  // In the Samples grid, with its source's credit (test-set/README.md requires one).
  credit?: string;
};

// The Samples heading (Adi, 2026-11-23).
const SAMPLES_HEADING = "What does this chart say?";

export type Freeze = "live" | "drag" | "drag-reject" | "rejected" | "reading";

export type Settings = {
  progress: ProgressStyle;
  readMs: number;
  freeze: Freeze;
  touch: "auto" | "on";
  // The gap between the credit row's logos (the panel, 2026-11-25): today's 16px or tighter, at
  // every width. Their height and the Pew–OWID gap are Adi's picks (logo-row.css).
  logoGap: "16" | "12" | "8";
  // Which nine the Samples grid shows (the picker, 2026-11-25): Samples has the drawn charts with
  // invented data (drawn/SPEC.md), Real samples the real charts. Only the real set has the
  // sources' logos.
  sampleSet: "drawn" | "real";
};

// What the harness hears about a paste, for the panel's note.
export type PasteNote = { width: number; height: number; matched: string | null };

type Chart = { image: StaticImageData; reading: ChartReading };
type Stage =
  | { kind: "empty" }
  | { kind: "reading"; chart: Chart; step: number; leaving: boolean }
  | { kind: "questions"; chart: Chart };

const HEADING = "paste-heading";
const PROGRESS = "read-progress";
const EXIT_MS = 210; // as the handoff into the reading: out at 0.7 of the 300ms fade in

const fadeOut = "transition-opacity duration-210 ease-fade motion-reduce:transition-none";
const fadeIn = "animate-fade-in motion-reduce:animate-none";

// ---- Small hooks ----

const subscribers = new Map<string, (cb: () => void) => () => void>();
const subscribeMq = (q: string) => {
  if (!subscribers.has(q))
    subscribers.set(q, (cb) => {
      const mq = window.matchMedia(q);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    });
  return subscribers.get(q)!;
};
const useMedia = (q: string) =>
  useSyncExternalStore(subscribeMq(q), () => window.matchMedia(q).matches, () => false);

const noop = () => () => {};
/** "⌘V" on a Mac, iPhone or iPad; "Ctrl+V" elsewhere. "⌘V" on the server, fixed after hydration. */
function usePasteKeys() {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘V" : "Ctrl+V"),
    () => "⌘V",
  );
}

/** A sample as a pasted file: fetched from its static URL, so it takes the paste's own path. */
export async function sampleFile(s: Sample) {
  const b = await (await fetch(s.image.src)).blob();
  return new File([b], s.id, { type: b.type || "image/png" });
}

// ---- The flow ----

export function Flow({
  variant,
  samples,
  grid,
  settings,
  pasteRef,
  onPasted,
}: {
  variant: Variant;
  samples: Sample[];
  // The Samples direction's grid, in order: drawn (Samples) or real (Real samples).
  grid: Sample[];
  settings: Settings;
  // The harness's sample buttons paste through this, the same path a real paste takes.
  pasteRef: { current: ((v: Verdict, sampleId?: string) => void) | null };
  onPasted: (n: PasteNote) => void;
}) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const coarse = useMedia("(pointer: coarse)");
  const touch = settings.touch === "on" || coarse;
  const [stage, setStage] = useState<Stage>({ kind: "empty" });
  const [message, setMessage] = useState<string | null>(null);
  const [drag, setDrag] = useState<"image" | "not-image" | "unknown" | null>(null);
  const timers = useRef<number[]>([]);
  const urls = useRef<string[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  // The read, faked: the steps run over readMs, then the read "returns" the stored reading.
  const start = useCallback(
    async (file: File, sampleId?: string) => {
      const src = URL.createObjectURL(file);
      urls.current.push(src);
      const size = await measure(src);
      const tooBig = judgeSize(size);
      if (tooBig) {
        setMessage(tooBig);
        return;
      }
      const sample =
        samples.find((s) => s.id === sampleId) ??
        samples.find((s) => s.image.width === size.width && s.image.height === size.height) ??
        null;
      onPasted({ ...size, matched: sample?.id ?? null });
      const chart: Chart = { image: { src, ...size }, reading: (sample ?? samples[0]).reading };
      setMessage(null);
      setStage({ kind: "reading", chart, step: 0, leaving: false });

      const stepMs = settings.readMs / STEPS.length;
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
      for (let i = 1; i < STEPS.length; i++) at(stepMs * i, () => setStage((s) => (s.kind === "reading" ? { ...s, step: i } : s)));
      // Slot keeps the chart where it is and fades only the progress out; the others fade the
      // whole step out. Reduced motion: no fade.
      const out = reduced ? 0 : EXIT_MS;
      at(settings.readMs, () => setStage((s) => (s.kind === "reading" ? { ...s, leaving: true } : s)));
      at(settings.readMs + out, () => setStage({ kind: "questions", chart }));
    },
    [samples, settings.readMs, reduced, onPasted],
  );

  const take = useCallback(
    (v: Verdict, sampleId?: string) => {
      if (stage.kind !== "empty") return;
      if (v.ok) void start(v.file, sampleId);
      else setMessage(v.message);
    },
    [stage.kind, start],
  );
  useEffect(() => {
    pasteRef.current = take;
  }, [pasteRef, take]);

  // Paste from anywhere on the page, except a text field (the Slot paste field is ours).
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      let ours = false;
      for (let el = t; el; el = el.parentElement) if (el.dataset.pasteField !== undefined) ours = true;
      if (t?.closest("input, textarea") || (t?.isContentEditable && !ours)) return;
      e.preventDefault();
      take(judgeClipboard(e.clipboardData));
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [take]);

  // A drop anywhere in the window. The enter/leave counter stops the state flickering as the
  // file crosses child elements; a drag that isn't files (selected text) is ignored; the
  // browser's own drop (opening the file in the tab) is always stopped.
  useEffect(() => {
    let depth = 0;
    const files = (e: DragEvent) => e.dataTransfer?.types.includes("Files");
    const enter = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      depth++;
      if (stage.kind === "empty") setDrag(judgeDrag(e.dataTransfer) as "image" | "not-image" | "unknown");
    };
    const over = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = stage.kind === "empty" && judgeDrag(e.dataTransfer) !== "not-image" ? "copy" : "none";
    };
    const leave = (e: DragEvent) => {
      if (!files(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDrag(null);
    };
    const drop = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      depth = 0;
      setDrag(null);
      take(judgeFiles([...(e.dataTransfer?.files ?? [])]));
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [stage.kind, take]);

  // Focus: the heading on load (a screen reader reads the invitation; no ring), the progress
  // while the read runs.
  useEffect(() => {
    if (stage.kind === "empty") document.getElementById(HEADING)?.focus({ preventScroll: true });
    if (stage.kind === "reading" && stage.step === 0) {
      window.scrollTo({ top: 0 });
      document.getElementById(PROGRESS)?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.kind]);

  const pasteButton = async () => take(await readClipboard());

  // The panel can hold the screen in one state, for review and screenshots.
  const f = settings.freeze;
  const frozenChart: Chart = { image: samples[0].image, reading: samples[0].reading };
  const shown: Stage = f === "reading" ? { kind: "reading", chart: frozenChart, step: 1, leaving: false } : stage;
  const dragShown = f === "drag" ? "image" : f === "drag-reject" ? "not-image" : shown.kind === "empty" ? drag : null;
  const messageShown =
    f === "rejected" ? "That’s a PDF, not an image. Take a screenshot of the one chart you need, then paste it." : message;

  if (shown.kind === "questions") {
    const enter: Enter = variant === "slot" ? "around" : "fade";
    // No questions: straight to the reading (Questions does this itself), faded in.
    const asks = toQuestionScreens(shown.chart.reading).length > 0;
    return <Questions reading={shown.chart.reading} image={shown.chart.image} enter={asks ? enter : "fade"} />;
  }

  const props: ScreenProps = {
    stage: shown,
    drag: dragShown,
    message: messageShown,
    touch,
    reduced,
    settings,
    samples: grid,
    onPasteButton: pasteButton,
    onFile: (file) => take(judgeFile(file)),
    onSample: (s) => void sampleFile(s).then((file) => take({ ok: true, file }, s.id)),
  };
  return (
    <>
      {variant === "statement" ? <Statement {...props} /> : variant === "slot" ? <Slot {...props} /> : <Samples {...props} />}
      {/* Statement: the whole window is the target, so a drag shows on the window: a sky ring
          just inside it (the focus ring's color and width). Samples shows it on its box. */}
      {variant === "statement" && dragShown === "image" ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-2 rounded-chart ring-2 ring-focus" />
      ) : null}
    </>
  );
}

type ScreenProps = {
  stage: Exclude<Stage, { kind: "questions" }>;
  drag: "image" | "not-image" | "unknown" | null;
  message: string | null;
  touch: boolean;
  reduced: boolean;
  settings: Settings;
  samples: Sample[];
  onPasteButton: () => void;
  onSample: (s: Sample) => void;
  onFile: (f: File) => void;
};

// ---- Shared parts ----

/** The rejection: ink words after the alert icon, no color (DESIGN.md: there's no error color).
 *  role="alert", so it's heard without moving focus. Always in the DOM, so it's announced. */
function Rejection({ message, center }: { message: string | null; center?: boolean }) {
  return (
    <div role="alert" className={cx("min-h-lh text-ui text-ink", center && "text-center")}>
      {message ? (
        <p className={cx("inline-flex items-start gap-2 text-left", fadeIn)}>
          <span className="mt-0.5 flex">
            <AlertIcon />
          </span>
          <span>{message}</span>
        </p>
      ) : null}
    </div>
  );
}

/** What the heading says, by state. */
function headingFor(drag: ScreenProps["drag"], rest: string) {
  if (drag === "image" || drag === "unknown") return "Drop it to read it";
  if (drag === "not-image") return "Only an image can be read";
  return rest;
}

/** The step's chart: the pasted image, named for what it is until the read names it. */
function PastedChart({ chart, layout = "side" }: { chart: Chart; layout?: "side" | "stacked" }) {
  return <ChartFigure layout={layout} image={chart.image} alt="The chart you pasted, being read." />;
}

function Progress({ p, stage }: { p: ScreenProps; stage: Extract<Stage, { kind: "reading" }> }) {
  return (
    <div id={PROGRESS} tabIndex={-1} className="focus-target">
      <ReadProgress
        style={p.settings.progress}
        step={stage.step}
        stepMs={p.settings.readMs / STEPS.length}
        frozen={p.settings.freeze === "reading"}
        reduced={p.reduced}
      />
    </div>
  );
}

// ---- 1. Statement ----

function Statement(p: ScreenProps) {
  const keys = usePasteKeys();
  if (p.stage.kind === "reading") {
    const s = p.stage;
    return (
      <main className={cx(fadeOut, "flex w-full flex-1 flex-col", s.leaving && "opacity-0")}>
        <div className={cx(fadeIn, "mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section")}>
          <div className="mx-auto w-full max-w-chart side:max-w-question">
            <PastedChart chart={s.chart} />
            <div className="mt-8">
              <Progress p={p} stage={s} />
            </div>
          </div>
        </div>
      </main>
    );
  }
  return (
    // Centered in the window under the header row: the invitation is all there is.
    <main className="flex w-full flex-1 flex-col justify-center px-gutter pb-section">
      <div className="mx-auto flex w-full max-w-lede flex-col items-center gap-stack text-center">
        <h1 id={HEADING} tabIndex={-1} className="focus-target text-display text-ink">
          {headingFor(p.drag, "Paste a chart")}
        </h1>
        <p className="text-lede text-pretty text-ink-muted">
          {p.touch
            ? "Copy a chart from Slack, an email or a deck, then tap Paste."
            : `Copy a chart from Slack, an email or a deck, then press ${keys}. Or drop the image anywhere on this page.`}
        </p>
        <div className="mt-2 flex w-full flex-col items-center gap-4">
          <Button size="action" width="full-on-phone" onClick={p.onPasteButton}>
            Paste
          </Button>
          {/* The rejection hangs under the caption, out of the flow, so the centered block
              doesn't move when it appears. */}
          <div className="relative w-full">
            <p className="text-caption text-ink-muted">One chart at a time: line, bar, area, donut, histogram or scatter. No account.</p>
            <div className="absolute inset-x-0 top-full pt-4">
              <Rejection message={p.message} center />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ---- 2. Slot ----

/** The empty chart: a y axis, an x axis and three gridlines, drawn at the chart's place in its
 *  proportions (the ferry's 560 × 400), in hairline gray, sky while an image is over it. No box
 *  around it: it's a chart with nothing in it, not a container. */
function EmptyChart({ hot }: { hot: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 560 400" className={cx("block h-auto w-full transition-colors duration-150 ease-out motion-reduce:transition-none", hot ? "text-focus" : "text-line")}>
      {[90, 170, 250].map((y) => (
        <line key={y} x1="48" x2="536" y1={y} y2={y} stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
      ))}
      <path d="M48 24 V340 H536" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {[48, 170, 292, 414, 536].map((x) => (
        <line key={x} x1={x} x2={x} y1="340" y2="348" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/** The stepper's row, held empty, so the chart sits exactly where the questions page puts it. */
function HeldStepperRow() {
  return (
    <div aria-hidden="true" className="invisible relative flex flex-col gap-2 sm:block">
      <div className="flex -ms-4.5 sm:absolute sm:top-0 sm:left-0 sm:-ms-3.5 sm:h-1 sm:items-center">
        <Button variant="text" size="icon" aria-label="Previous question" disabled tabIndex={-1}>
          <ArrowLeftIcon />
        </Button>
      </div>
      <div className="sm:px-12">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
          <Stepper aria-label="Questions" current={0} steps={[{ label: "Question 1" }]} />
        </div>
      </div>
    </div>
  );
}

function SlotFrame({ children, below }: { children: ReactNode; below: ReactNode }) {
  // The questions page's column, to the class (Questions.tsx).
  return (
    <main className="flex w-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-page flex-col px-gutter pb-page-start sm:pt-6">
        <HeldStepperRow />
        <div className="mx-auto mt-8 w-full max-w-chart side:max-w-question">{children}</div>
        <div className="mx-auto mt-6 flex w-full max-w-chart flex-col gap-4.5 pt-1.5 sm:mt-8 sm:pt-0 side:max-w-question">{below}</div>
      </div>
    </main>
  );
}

function Slot(p: ScreenProps) {
  const keys = usePasteKeys();
  if (p.stage.kind === "reading") {
    const s = p.stage;
    return (
      <SlotFrame
        below={
          <div className={cx(fadeOut, s.leaving && "opacity-0")}>
            <Progress p={p} stage={s} />
          </div>
        }
      >
        <div className={fadeIn}>
          <PastedChart chart={s.chart} />
        </div>
      </SlotFrame>
    );
  }
  const hot = p.drag === "image" || p.drag === "unknown";
  const target = (
    <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-6 text-center">
      <span className="text-heading text-ink">{headingFor(p.drag, p.touch ? "Touch and hold to paste" : "Paste a chart here")}</span>
      <span className="text-caption text-ink-muted">{p.touch ? "Then tap Paste in the menu." : `Press ${keys}, click, or drop an image.`}</span>
    </span>
  );
  return (
    <SlotFrame
      below={
        <>
          <h1 id={HEADING} tabIndex={-1} className="focus-target text-heading text-ink max-sm:text-center">
            Paste the chart you need to check
          </h1>
          <p className="text-body text-pretty text-ink-muted max-sm:text-center">
            Copy it from Slack, an email or a deck. ChartReader reads it, asks about anything it can’t read clearly, then
            explains what it shows and what it can’t.
          </p>
          <Rejection message={p.message} />
        </>
      }
    >
      {p.touch ? (
        // A phone: the empty chart is a paste field. Touch and hold shows the system's Paste.
        // inputmode="none" keeps the keyboard down; nothing typed lands in it.
        <div
          data-paste-field
          contentEditable
          suppressContentEditableWarning
          inputMode="none"
          role="textbox"
          aria-label="Paste a chart here"
          aria-describedby="slot-hint"
          onBeforeInput={(e) => e.preventDefault()}
          onInput={(e) => (e.currentTarget.textContent = "")}
          className="relative block cursor-text rounded-chart caret-transparent"
        >
          <EmptyChart hot={hot} />
          <span id="slot-hint">{target}</span>
        </div>
      ) : (
        // A mouse or the keyboard: the empty chart is a button that pastes from the clipboard
        // (the browser asks once); ⌘V and a drop work from anywhere.
        <button
          type="button"
          onClick={p.onPasteButton}
          className="relative block w-full cursor-pointer rounded-chart"
        >
          <EmptyChart hot={hot} />
          {target}
        </button>
      )}
    </SlotFrame>
  );
}

// ---- 3. Samples ----

// The credit row's logos (Adi, 2026-11-25): in this order (EIA, BLS, Pew, OWID since later that
// day; OWID, Pew, EIA, BLS before), 24px tall (Adi's pick from 40, 36, 32, 28 and 24px on the
// panel), widths following each aspect ratio (EIA 33, BLS 27.4, Pew 60.7, OWID 42px; 211px with
// the gaps), 16px apart (gap-4). Pew's wordmark and OWID's lettering have capitals about 6.3px;
// the BLS seal's ring text is unreadable at this size. Later still, Adi's picks: 18px tall on
// phones, under 640px (EIA 24.8, BLS 20.5, Pew 45.5, OWID 31.5px; 170px with 16px gaps), and 20px
// from 640px (EIA 27.5, BLS 22.8, Pew 50.6, OWID 35px; 184px), with Pew to OWID 4px tighter at
// every width, since Pew's ragged right edge against OWID's flat box reads wider. The gap is on
// the panel. The sizes are set in logo-row.css.
const SOURCES: SourceLogoId[] = ["eia", "bls", "pew", "owid"];
const SOURCES_NAME =
  "Charts from the U.S. Energy Information Administration, the U.S. Bureau of Labor Statistics, Pew Research Center and Our World in Data";
// The gap is on the panel: 16, 12 or 8px (gap-4, gap-3, gap-2), as class names Tailwind can see.
const LOGO_GAP: Record<Settings["logoGap"], string> = { "16": "gap-4", "12": "gap-3", "8": "gap-2" };


// Adi's picks for the Samples look (2026-11-23), from the panel's options: the illustration at
// 67% of the heading's width; the drop box's edge in line (1.31:1 on the light page, 1.37:1 on
// the dark one; control-edge, on-disabled-quiet and the 10% chart edge weren't taken); the
// upload icon's stroke at 1.25 (1.88px at 24px; 1.75, 1.5 and 1.0 weren't taken); the Statista
// wordmark in the "Charts by" gray (on-secondary and ink weren't taken). Since 2026-11-25 the
// credit is four sources' logos, in that same gray (SOURCES, below).
const ILLUSTRATION_WIDTH = "67%";


/** Upload: a tray and an arrow up out of it, on the icons' 16-unit grid with their round caps
 *  and joins (src/components/ui/icons.tsx), shown at 24px, so one unit is 1.5px; the stroke is
 *  1.25 (1.88px), lighter than the other icons' 1.75 at this size (Adi). Decorative. */
function UploadIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="size-6 shrink-0 text-ink-muted"
    >
      <path d="M8 10V2.75M4.75 6 8 2.75 11.25 6M2.75 9.75v2.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-2.5" />
    </svg>
  );
}

function Samples(p: ScreenProps) {
  const keys = usePasteKeys();
  const input = useRef<HTMLInputElement>(null);

  const reading = p.stage.kind === "reading" ? p.stage : null;
  if (reading) {
    // The read: the reading's own frame (ReadingView), words on the left and the chart on the
    // right from 1024px, stacked below it.
    return (
      <main className={cx(fadeOut, "flex w-full flex-col", reading.leaving && "opacity-0")}>
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section">
          <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
            <div className={cx(fadeIn, "min-w-0")}>
              <ReadingHeader
                layout="side"
                overline="Reading"
                headline="Reading your chart"
                subheading="It takes a few seconds. If anything on it isn’t clear, ChartReader asks before it explains."
              />
            </div>
            <div className={cx(fadeIn, "min-w-0")}>
              <PastedChart chart={reading.chart} />
              <div className="mt-8">
                <Progress p={p} stage={reading} />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const hot = p.drag === "image" || p.drag === "unknown";
  const choose = () => input.current?.click();

  return (
    <main className="flex w-full flex-col">
      <div className="mx-auto flex w-full max-w-page flex-col items-center px-gutter pt-page-start pb-section">
        {/* The illustration and the heading. The grid is as wide as the heading: the
            illustration's box is w-0 min-w-full, so it adds nothing to that width and then fills
            it, and the illustration is 67% of it, centered. */}
        <div className="inline-grid max-w-headline justify-items-center gap-6">
          <div className="flex w-0 min-w-full justify-center">
            <Illustration width={ILLUSTRATION_WIDTH} />
          </div>
          <h1 id={HEADING} tabIndex={-1} className="focus-target text-center text-display text-ink">
            {SAMPLES_HEADING}
          </h1>
        </div>
        <p className="mt-stack max-w-lede text-center text-lede text-pretty text-ink-muted">
          {p.touch
            ? "Take a screenshot of the chart, then choose it below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t."
            : `Copy a chart from Slack, an email or a deck and press ${keys}, or drop a chart in the box below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t.`}
        </p>

        {/* The drop box: a deliberate exception to "no containers" (decisions/surfaces.md,
            2026-11-23 and 24). It's a functional drop target, not a card: a dashed edge in line
            (the hairline gray; three darker steps weren't taken) and no fill at rest (the
            surface fill was tried on 2026-11-24 and reverted by Adi); while an image is over the
            window, a solid sky edge and the pale sky fill. A drop anywhere in the window lands
            here. A click anywhere in it opens the file picker too; the button is the keyboard's
            way in. */}
        <div
          role="group"
          aria-labelledby="drop-line"
          aria-describedby="drop-formats"
          onClick={(e) => {
            if (!(e.target instanceof Element && e.target.closest("button"))) choose();
          }}
          className={cx(
            "mt-block flex w-full max-w-headline cursor-pointer flex-col items-center rounded-input border border-dashed px-6 py-12 text-center",
            "transition-colors duration-150 ease-out motion-reduce:transition-none",
            hot ? "border-solid border-focus bg-secondary" : "border-line",
          )}
        >
          <UploadIcon />
          <p id="drop-line" className="mt-4 text-heading text-ink">
            {hot
              ? "Drop it to read it"
              : p.drag === "not-image"
                ? "Only an image can be read"
                : p.touch
                  ? "Choose a chart image"
                  : "Drop a chart image here"}
          </p>
          <p id="drop-formats" className="mt-1 text-caption text-ink-muted">
            {FORMATS}
          </p>
          <div className="mt-6" data-choose-file>
            {/* Secondary, not primary (Adi, 2026-11-24): the screen has no primary button. Its
                phone height is 38px, as from 640px, with a 44px tap area (choose-height.css). */}
            <Button variant="secondary" size="action" onClick={choose}>
              Choose file
            </Button>
          </div>
          {/* The system's file picker, images the read takes only. Cleared after each pick, so
              choosing the same file again still counts. */}
          <input
            ref={input}
            type="file"
            accept={ACCEPT}
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) p.onFile(file);
            }}
          />
          {/* The rejection, under the button; empty, it takes no room, so the box's padding
              stays even. role="alert" is always there, so a message is heard when it lands. */}
          <div role="alert" className={cx("w-full max-w-lede text-ui text-ink", p.message && "mt-4")}>
            {p.message ? (
              <p className={cx("inline-flex items-start gap-2 text-left", fadeIn)}>
                <span className="mt-0.5 flex">
                  <AlertIcon />
                </span>
                <span>{p.message}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* The samples. Above them, "Try a sample" at the left and the sources' logos at the
            right, centered on each other, at every width (on phones too since Adi, 2026-11-25:
            at 360px the logos fit beside the overline, at least 12px from it).
            The logos (Adi, 2026-11-25) are EIA, BLS, Pew Research Center and Our World in Data,
            in that order, in ink-muted, the gray "Charts by" used (recolored, Adi's call:
            decisions/color.md; SourceLogos.tsx; OWID's bar a step darker, logo-shade; EIA a
            little softer, logo-soft), 18px tall on phones and 20px from 640px, 16px apart by default (see SOURCES).
            The row is one image to a screen reader, named for all four; each chart's own source
            and licence is in its name too. */}
        <section aria-labelledby="samples-heading" className="mt-block flex w-full max-w-headline flex-col">
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            <Overline as="h2" id="samples-heading">
              Try a sample
            </Overline>
            {/* The drawn set's charts have no sources, so only the real set has the logos. */}
            {p.settings.sampleSet === "real" ? (
              <div role="img" aria-label={SOURCES_NAME} className={cx("flex items-center text-ink-muted", LOGO_GAP[p.settings.logoGap])}
                data-logo-row
              >
                {SOURCES.map((id) => (
                  // EIA in logo-soft: its solid strokes looked darker than OWID's box in ink-muted.
                  <SourceLogo
                    key={id}
                    id={id}
                    className={cx(id === "eia" && "text-logo-soft")}
                  />
                ))}
              </div>
            ) : null}
          </div>
          <ul className="mt-6 grid w-full grid-cols-1 items-start gap-6 sm:grid-cols-2 side:grid-cols-3">
            {p.samples.map((s, i) => (
              // Nine fill 3 × 3 from 1024px. In two columns (tablets) and one (phones) the last
              // (reservoir level in the drawn set, OWID tobacco use in the real one) is hidden,
              // not removed, for a clean 2 × 4 and 1 × 8.
              <li key={s.id} className={cx(i === 8 && "hidden side:block")}>
                <button
                  type="button"
                  onClick={() => p.onSample(s)}
                  aria-label={`Sample chart: ${s.reading.chart.title || s.name}. ${s.credit}.`}
                  className="flex w-full cursor-pointer rounded-chart"
                >
                  <NextImage
                    src={s.image}
                    alt=""
                    // design-lint-allow: next/image builds its srcset from pixel widths (a third of the 900px column)
                    sizes="(min-width: 1024px) 284px, (min-width: 640px) 50vw, 100vw"
                    loading="eager"
                    className="chart-edge block h-auto w-full rounded-chart object-contain"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
