"use client";
// The paste screen and the reading step (PRODUCT.md, The flow, steps 1 and 2), leading into the
// questions page (Questions.tsx) or straight to the reading when the read asks nothing. The app at
// "/" (src/app/page.tsx) renders it with the Recreated samples; /proto/paste, Adi's workbench,
// renders it inside its harness (sample sets, picker, panel) through the same props.
//
// The Samples layout (Adi's pick, 2026-11-23, laid out after a reference he likes): Adi's
// illustration over a centered heading, "What does this chart say?", centered supporting text, a
// drop box with Choose file, "Try a sample" with the
// sources' logos, and nine charts in a 3 × 3 grid (2 × 4 on tablets, where the ninth is hidden;
// one column of all nine on phones). After a choice, the read's Loader; then the questions page or
// the reading, or a failure path's message back in the drop box (failure.ts).
//
// A pasted, dropped or chosen chart is read for real when the server says it can (live.ts). A
// sample tile always reads its stored reading. With real reads off, the app says it can't read
// charts right now; the workbench instead reads a stand-in (a stored reading the same size, else
// its ferry).
//
// Paste works from anywhere on the page (a document listener), except inside a text field.
// A drop works anywhere in the window. Focus: on load, the page's heading (no ring), so a
// screen reader reads the invitation; during the read, the progress (a status); then the
// questions page takes it.
import type { StaticImageData } from "next/image";
import NextImage from "next/image";
import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, Overline } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import type { Reading } from "@/lib/reading/contract";
import type { MarkAvoid } from "@/lib/reading/screen";
import { type ReadTokens, readDuration } from "@/lib/read/timing";
import { heicToJpeg } from "@/lib/paste/heic";
import { ACCEPT, FORMATS, HEIC_FAILED, PDF, type Verdict, isHeic, judgeClipboard, judgeDrag, judgeFile, judgeFiles, judgeSize, measure } from "@/lib/paste/intake";
import { Illustration } from "./art/Illustration";
import { SourceLogo, type SourceLogoId } from "./art/SourceLogos";
import { failureMessage } from "@/lib/paste/failure";
import { type LiveRead, liveMessage, prepareForRead, readForReal, readsAreReal } from "@/lib/paste/live";
import { Questions } from "./Questions";
import { READ_ESTIMATE_MS } from "@/lib/paste/countdown";
import { ReadProgress, STEPS } from "./ReadProgress";
import "./choose-height.css";
import "./logo-row.css";
import "./theme-image.css";


export type Sample = {
  id: string;
  name: string;
  // What the workbench's panel says beside the name.
  note?: string;
  image: StaticImageData;
  // Recreated only (2026-11-26): the chart's dark version, the same size and layout, shown in
  // place of image in dark mode (recreated/README.md, "Dark versions").
  imageDark?: StaticImageData;
  // Recreated only (2026-11-26): the chart's printed text (draw.py), which the reading's marks
  // keep off: never on the header, and on other text only where nothing beside is clear.
  avoid?: MarkAvoid;
  // What the read "returns": its stored reading, or (the Failures set) a failure path's, which
  // comes back to the drop box as a rejection (failure.ts).
  reading: Reading;
  // In the Samples grid, with its source's credit (test-set/README.md requires one).
  credit?: string;
  // The workbench's Failures set (2026-12-03): the server refuses the read instead, as a real read
  // past its daily limit is refused, so it comes back with that message (live.ts). Its reading is
  // never shown.
  refusal?: "daily_limit";
  // The workbench's "Wait" (2026-11-28): the output tokens of the read that made this reading, per
  // call, so it can be played at a real read's pace (timing.ts). Left out, the eval's medians.
  tokens?: ReadTokens;
};

// The drop box's gap above Choose file (from the formats line) and above a rejection's message
// (from the button): one spacing step for both, so they can't drift (Adi, 2026-11-26; the message
// was mt-4). The message's margin is there only with a message, so the box's padding stays even.
const DROP_GAP = "mt-6";

// Every message in the drop box, a refused file's or a failed read's, is one treatment (Adi,
// 2026-11-27): red text, no icon, text-failure (14px at 1.7), centered, DROP_GAP above,
// role="alert". Only the width differs by kind: a file's is max-w-lede at every width; a read's is
// max-w-lede on phones and max-w-failure (448px) from 640px. DropMessage draws both; nothing else
// does.

// The Samples heading (Adi, 2026-11-23).
const SAMPLES_HEADING = "What does this chart say?";

export type Freeze = "live" | "drag" | "drag-reject" | "rejected" | "reading";

// The workbench's panel (/proto/paste); the app uses the defaults.
export type Settings = {
  // How long a sample's read takes, its Loader's words spread over it, when wait is "quick".
  readMs: number;
  freeze: Freeze;
  touch: "auto" | "on";
  // How a stored reading is played (2026-11-28, docs/decisions/reading.md, "Where a read's time
  // goes"): "quick", over readMs; "today", at a real read's pace (timing.ts), the Loader's words
  // moving on every 20 s as a real read's do. ("Streamed" was tried and dropped: Adi,
  // 2026-11-29, nothing shows until the reading is done.) "40", "60" and "90" (2026-11-29; "65" until the estimate became 60 s, 2026-12-02): a
  // simulated real read of that many seconds, through the real read's loader and countdown, to
  // preview a read that ends early, on time and late without paying for one.
  wait: "quick" | "today" | "40" | "60" | "90";
  // CANDIDATE (2026-12-03, Adi to pick): the paste screen's top gap from 1024px, the header row →
  // the illustration. "48" is today's (page-start, block from 1024px).
  topGap: TopGap;
};
export type TopGap = "48" | "44" | "40" | "36";
// The paste screen's top padding from 1024px, read by side:pt-(--top-gap); under 1024px it's
// page-start, unchanged. The spacing steps jump from 32 to 48, so the options are built from
// existing tokens for the workbench only: 44 is the hit size, 36 the pill-height size, and 40 has
// no token at all (block less spacing-2). Whichever Adi picks needs a spacing step of its own
// (spacing-11, -10 or -9) and a role for this gap (docs/decisions/reading.md).
const TOP_GAP: Record<TopGap, string | undefined> = {
  "48": undefined,
  "44": "var(--spacing-hit)",
  "40": "calc(var(--spacing-block) - var(--spacing-2))",
  "36": "var(--spacing-pill-height)",
};
export const DEFAULT_SETTINGS: Settings = { readMs: 4500, freeze: "live", touch: "auto", wait: "quick", topGap: "48" };
// The drop box's heading → its formats line: 8px, spacing-2 (Adi, 2026-12-02; was 4px).
const DROP_LINE_GAP = "mt-2";

// What the workbench hears about a paste, for the panel's note.
// live: the image was read for real by the API (live.ts), not by a stored reading.
export type PasteNote = { width: number; height: number; matched: string | null; live?: boolean };

type Chart = { image: StaticImageData; imageDark?: StaticImageData; avoid?: MarkAvoid; reading: Reading };
type Stage =
  | { kind: "empty" }
  // chart is null while a HEIC is made into a JPEG (heic.ts), under the same loader.
  // countdown: a real read's (or the workbench's simulated one), with its start.
  | { kind: "reading"; chart: Chart | null; step: number; leaving: boolean; countdown?: { startedAt: number; estimateMs: number } }
  | { kind: "questions"; chart: Chart };

const HEADING = "paste-heading";
const REJECTION = "drop-rejection";
const PROGRESS = "read-progress";
const EXIT_MS = 210; // as the handoff into the reading: out at 0.7 of the 300ms fade in
// A real read takes about a minute (live.ts): its Loader's words move on a third of the estimate
// each (20 s, of 60 s; 2026-12-02, they were about 22 s of 65 s), in step with the countdown, then
// hold on the last.
const LIVE_STEP_MS = READ_ESTIMATE_MS / 3;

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

const noPaste = () => {};

export function PasteFlow({
  samples,
  logos = true,
  standIn,
  settings = DEFAULT_SETTINGS,
  pasteRef,
  onPasted = noPaste,
}: {
  // The grid's nine, in order.
  samples: Sample[];
  // The sources' logos beside "Try a sample" (the samples have sources: not the workbench's drawn
  // or failure sets).
  logos?: boolean;
  // The workbench only: with real reads off, a pasted chart is read as the sample the same size,
  // else as this. Without it (the app), a pasted chart with real reads off gets the "can't read
  // charts right now" message.
  standIn?: Sample;
  settings?: Settings;
  // The workbench's sample buttons paste through this, the same path a real paste takes.
  pasteRef?: { current: ((v: Verdict, sampleId?: string) => void) | null };
  onPasted?: (n: PasteNote) => void;
}) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  // The workbench's "touch: on" forces the phone's words. Otherwise CSS picks them by pointer
  // (pointer-coarse:), so the server's HTML already has the right ones: picking them in JS after
  // hydration flashed the mouse's "Drop a chart image here" on phones (Adi, 2026-11-30).
  const touch = settings.touch === "on";
  const [stage, setStage] = useState<Stage>({ kind: "empty" });
  const ready = stage.kind === "empty";
  // The drop box's message: a refused file's, or a read that gave no reading (failure.ts).
  const [message, setMessage] = useState<DropMessageProps | null>(null);
  const refuse = (text: string) => setMessage({ text, kind: "file" });
  const [drag, setDrag] = useState<"image" | "not-image" | "unknown" | null>(null);
  const timers = useRef<number[]>([]);
  const urls = useRef<string[]>([]);
  // Whether the server reads for real (live.ts), asked once; a read in flight, to stop on leaving.
  const real = useRef<Promise<boolean> | null>(null);
  const inFlight = useRef<AbortController | null>(null);
  useEffect(() => {
    real.current = readsAreReal();
    return () => inFlight.current?.abort();
  }, []);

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
      // A HEIC or HEIF becomes a JPEG first, under the reading loader (Adi, 2026-11-26). If it
      // can't, the box comes back with the refusal.
      if (isHeic(file)) {
        setMessage(null);
        setStage({ kind: "reading", chart: null, step: 0, leaving: false });
        try {
          file = (await heicToJpeg(file)).file;
        } catch {
          setStage({ kind: "empty" });
          refuse(HEIC_FAILED);
          return;
        }
      }
      const src = URL.createObjectURL(file);
      urls.current.push(src);
      const size = await measure(src);
      const tooBig = judgeSize(size);
      if (tooBig) {
        setStage({ kind: "empty" });
        refuse(tooBig);
        return;
      }
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
      const out = reduced ? 0 : EXIT_MS;
      // A sample tile (or the panel's sample buttons) always reads its stored reading.
      const chosen = samples.find((s) => s.id === sampleId) ?? null;

      // The real read (2026-11-27, live.ts): a pasted, dropped or chosen image, when the server
      // reads for real. The Loader runs until the answer comes, its words moving on every
      // LIVE_STEP_MS and holding on the last, with the countdown under them (2026-11-29).
      if (!chosen && (await (real.current ?? Promise.resolve(false)))) {
        onPasted({ ...size, matched: null, live: true });
        setMessage(null);
        setStage({ kind: "reading", chart: null, step: 0, leaving: false, countdown: { startedAt: Date.now(), estimateMs: READ_ESTIMATE_MS } });
        const steps = STEPS.slice(1).map((_, i) =>
          window.setTimeout(() => setStage((s) => (s.kind === "reading" ? { ...s, step: i + 1 } : s)), LIVE_STEP_MS * (i + 1)),
        );
        const controller = new AbortController();
        inFlight.current = controller;
        let result: LiveRead;
        try {
          result = await readForReal(await prepareForRead(file, size), controller.signal);
        } catch (e) {
          steps.forEach((t) => window.clearTimeout(t));
          if ((e as Error).name === "AbortError") return; // the person left
          result = { ok: false, code: "invalid" }; // the image couldn't be drawn to send
        }
        steps.forEach((t) => window.clearTimeout(t));
        inFlight.current = null;
        if (result.ok || result.code !== "off") {
          // The Loader fades out, then the answer: the questions or the reading, a failure path's
          // message, or why there's no reading (a limit, a time-out, an error), in the drop box.
          setStage((s) => (s.kind === "reading" ? { ...s, leaving: true } : s));
          const answer = result;
          at(out, () => {
            if (!answer.ok) {
              setStage({ kind: "empty" });
              setMessage({ text: liveMessage(answer), kind: "file" });
              return;
            }
            const failed = failureMessage(answer.reading);
            if (failed) {
              setStage({ kind: "empty" });
              setMessage({ text: failed, kind: "read" });
            } else setStage({ kind: "questions", chart: { image: { src, ...size }, reading: answer.reading } });
          });
          return;
        }
        // Real reads turned out to be off.
        real.current = Promise.resolve(false);
      }

      // Real reads off: the app can't read a pasted chart and says so; the workbench reads a
      // stand-in, the sample the same size, else its ferry.
      const all = standIn ? [standIn, ...samples] : samples;
      const sample = chosen ?? (standIn ? (all.find((s) => s.image.width === size.width && s.image.height === size.height) ?? standIn) : null);
      onPasted({ ...size, matched: sample && sample !== standIn ? sample.id : null });
      if (!sample) {
        setStage({ kind: "empty" });
        setMessage({ text: liveMessage({ ok: false, code: "off" }), kind: "file" });
        return;
      }
      const chart: Chart = { image: { src, ...size }, imageDark: sample.imageDark, avoid: sample.avoid, reading: sample.reading };
      // The workbench's Wait: a quick read over the panel's length, or a real read's length (its
      // stored tokens' time, or a set 40, 60 or 90 s), through the real read's loader: its steps'
      // pace and the countdown. "/" always reads a sample quickly, with no countdown.
      const quick = settings.wait === "quick";
      setMessage(null);
      setStage({ kind: "reading", chart, step: 0, leaving: false, countdown: quick ? undefined : { startedAt: Date.now(), estimateMs: READ_ESTIMATE_MS } });

      // A failure path (can't read reliably, crop to a single chart, not supported) comes back to
      // the paste screen as the drop box's rejection, with no image (Adi, 2026-11-27).
      // A refusal stand-in (the workbench's daily limit) comes back with the live read's message,
      // as a refused file's: its reset time is four hours on.
      const refused = sample.refusal ? liveMessage({ ok: false, code: sample.refusal, retryAt: Date.now() + 4 * 3600_000 }) : null;
      const failed = refused ?? failureMessage(chart.reading);
      const loaderMs = quick ? settings.readMs : settings.wait === "today" ? readDuration(chart.reading, sample.tokens) : Number(settings.wait) * 1000;
      // The Loader's words: spread over a quick read; at a real read's pace otherwise.
      const stepMs = quick ? loaderMs / STEPS.length : LIVE_STEP_MS;
      for (let i = 1; i < STEPS.length; i++) at(stepMs * i, () => setStage((s) => (s.kind === "reading" ? { ...s, step: i } : s)));
      // The whole step fades out. Reduced motion: no fade.
      at(loaderMs, () => setStage((s) => (s.kind === "reading" ? { ...s, leaving: true } : s)));
      at(loaderMs + out, () => {
        if (failed) {
          setStage({ kind: "empty" });
          setMessage({ text: failed, kind: refused ? "file" : "read" });
        } else setStage({ kind: "questions", chart });
      });
    },
    [samples, standIn, settings.readMs, settings.wait, reduced, onPasted],
  );

  // Where the page was when a file came in, and how tall the drop box's message was then, so the
  // page stays where it was when a message appears (below).
  const scrolledTo = useRef(0);
  const messageHeight = useRef(0);
  const take = useCallback(
    (v: Verdict, sampleId?: string) => {
      if (!ready) return;
      scrolledTo.current = window.scrollY;
      messageHeight.current = dropMessageHeight();
      if (v.ok) void start(v.file, sampleId);
      else refuse(v.message);
    },
    [ready, start],
  );
  useEffect(() => {
    if (pasteRef) pasteRef.current = take;
  }, [pasteRef, take]);

  // Paste from anywhere on the page, except a text field.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t?.closest("input, textarea") || t?.isContentEditable) return;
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
      if (ready) setDrag(judgeDrag(e.dataTransfer) as "image" | "not-image" | "unknown");
    };
    const over = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = ready && judgeDrag(e.dataTransfer) !== "not-image" ? "copy" : "none";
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
  }, [ready, take]);

  // Where the page goes when a message appears (Adi, 2026-12-02 and 2026-12-03), wherever it came
  // from: a paste, a drop, the file picker, or a read that came back without a reading.
  // - If any of the message is on screen, the page stays where it was when the file came in (a
  //   read's screen takes the page to the top, so it's put back). Only when the message lands
  //   above what's on screen does scrollY change, by the message's height, so what's on screen
  //   doesn't move down (as the browser's scroll anchoring does, where there is any: Safari has
  //   none).
  // - If the message would be out of view above the viewport (its box's bottom edge above the top
  //   of the viewport, below the top bar when the bar is pinned), the visitor has scrolled past
  //   the drop box: the page scrolls to the top, smoothly (at once under reduced motion), so they
  //   see the drop box and the message.
  // Either way its role="alert" is heard once, and focus, when it moves, doesn't scroll.
  useLayoutEffect(() => {
    if (stage.kind !== "empty" || !message) return;
    const box = document.getElementById(REJECTION);
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const grew = dropMessageHeight() - messageHeight.current;
    const to = scrolledTo.current + (top < scrolledTo.current ? grew : 0);
    messageHeight.current = dropMessageHeight();
    if (rect.bottom + window.scrollY <= to + topBarInset()) {
      window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
      return;
    }
    if (Math.abs(window.scrollY - to) >= 1) window.scrollTo({ top: to, behavior: "instant" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.kind, message]);

  // Focus: the heading on load (a screen reader reads the invitation; no ring), the progress
  // while the read runs. Back from a read with a message (a failure path, a limit, a HEIC that
  // couldn't be converted), the message takes focus without scrolling (Adi, 2026-12-02: it used to
  // be scrolled to the middle of the viewport, which moved the page); the effect above has put
  // the page back. A layout effect, so the page never shows a frame at the top first.
  useLayoutEffect(() => {
    if (stage.kind === "empty") {
      const rejection = message ? document.getElementById(REJECTION) : null;
      if (rejection) rejection.focus({ preventScroll: true });
      else document.getElementById(HEADING)?.focus({ preventScroll: true });
    }
    if (stage.kind === "reading" && stage.step === 0) {
      window.scrollTo({ top: 0 });
      document.getElementById(PROGRESS)?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.kind]);

  // "Read another chart" on the reading: back to the paste screen, empty, at the top, its heading
  // focused (the effect above). It replaces the workbench's "Start over" for a reader.
  const another = useCallback(() => {
    setMessage(null);
    setStage({ kind: "empty" });
    window.scrollTo({ top: 0 });
  }, []);

  // The workbench's panel can hold the screen in one state, for review and screenshots.
  const f = settings.freeze;
  const held = standIn ?? samples[0];
  const frozenChart: Chart = { image: held.image, imageDark: held.imageDark, avoid: held.avoid, reading: held.reading };
  const shown: Stage = f === "reading" ? { kind: "reading", chart: frozenChart, step: 1, leaving: false } : stage;
  const dragShown = f === "drag" ? "image" : f === "drag-reject" ? "not-image" : shown.kind === "empty" ? drag : null;
  const messageShown: DropMessageProps | null = f === "rejected" ? { text: PDF, kind: "file" } : message;

  // The questions page, or straight to the reading when the read asks nothing (Questions does
  // this itself), faded in. Only a reading gets here: a failure path is back on the paste screen.
  if (shown.kind === "questions") {
    const { reading: r, image: img } = shown.chart;
    if (r.path === "read")
      return (
        <Questions
          reading={r}
          image={img}
          imageDark={shown.chart.imageDark}
          avoid={shown.chart.avoid}
          onAnother={another}
        />
      );
  }

  const props: ScreenProps = {
    stage: shown.kind === "questions" ? { kind: "empty" } : shown,
    drag: dragShown,
    message: messageShown,
    touch,
    logos,
    topGap: settings.topGap,
    samples,
    onFile: (file) => take(judgeFile(file)),
    onSample: (s) => void sampleFile(s).then((file) => take({ ok: true, file }, s.id)),
  };
  return <Samples {...props} />;
}

type ScreenProps = {
  stage: Exclude<Stage, { kind: "questions" }>;
  drag: "image" | "not-image" | "unknown" | null;
  message: DropMessageProps | null;
  // Forced by the workbench; else the pointer decides, in CSS (ByPointer).
  touch: boolean;
  logos: boolean;
  // The top gap from 1024px (Settings.topGap).
  topGap: TopGap;
  samples: Sample[];
  onSample: (s: Sample) => void;
  onFile: (f: File) => void;
};

// ---- Shared parts ----

/** Words for a mouse or for a finger, picked in CSS by the pointer (as ReadingView's caption), so
 *  they're right in the server's HTML and don't flash at hydration. The other is display: none, so
 *  a screen reader hears one. The workbench's touch: on forces the finger's. */
function ByPointer({ touch, fine, coarse }: { touch: boolean; fine: string; coarse: string }) {
  if (touch) return coarse;
  return (
    <>
      <span className="pointer-coarse:hidden">{fine}</span>
      <span className="hidden pointer-coarse:inline">{coarse}</span>
    </>
  );
}

/** The read's progress, focused while it runs (a focus-target: no ring). */
function Progress({ stage }: { stage: Extract<Stage, { kind: "reading" }> }) {
  return (
    <div id={PROGRESS} tabIndex={-1} className="focus-target h-full w-full">
      <ReadProgress step={stage.step} countdown={stage.countdown} />
    </div>
  );
}

// ---- Samples ----

// The credit row's logos (Adi, 2026-11-25): in this order (EIA, BLS, Pew, OWID since later that
// day; OWID, Pew, EIA, BLS before), 24px tall (Adi's pick from 40, 36, 32, 28 and 24px on the
// panel), widths following each aspect ratio (EIA 33, BLS 27.4, Pew 60.7, OWID 42px; 211px with
// the gaps), 16px apart (gap-4). Pew's wordmark and OWID's lettering have capitals about 6.3px;
// the BLS seal's ring text is unreadable at this size. Later still, Adi's picks: 18px tall on
// phones, under 640px (EIA 24.8, BLS 20.5, Pew 45.5, OWID 31.5px; 170px with 16px gaps), and 20px
// from 640px (EIA 27.5, BLS 22.8, Pew 50.6, OWID 35px; 184px), with Pew to OWID 4px tighter at
// every width, since Pew's ragged right edge against OWID's flat box reads wider. The gap, Adi's
// pick: 14px at every width (gap-3.5, spacing-3.5). Pew to OWID is 11px (Adi's pick, 2026-11-26:
// the pull is 3px, was 4px and 10px). The sizes and the pull are set in logo-row.css.
const SOURCES: SourceLogoId[] = ["eia", "bls", "pew", "owid"];
const SOURCES_NAME =
  "Charts from the U.S. Energy Information Administration, the U.S. Bureau of Labor Statistics, Pew Research Center and Our World in Data";


// Adi's picks for the Samples look (2026-11-23), from the panel's options: the illustration at
// 67% of the heading's width; the drop box's edge in line (1.31:1 on the light page, 1.37:1 on
// the dark one; control-edge, on-disabled-quiet and the 10% chart edge weren't taken); the
// upload icon's stroke at 1.25 (1.88px at 24px; 1.75, 1.5 and 1.0 weren't taken); the Statista
// wordmark in the "Charts by" gray (on-secondary, now on-primary, and ink weren't taken). Since 2026-11-25 the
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

type DropMessageProps = {
  text: string;
  // "file": a refused file (PDF, HEIC that couldn't be opened, another type, pasted text, too
  // big), max-w-lede at every width. "read": a read that gave no reading (failure.ts), 448px
  // (max-w-failure) from 640px (Adi, 2026-11-27).
  kind: "file" | "read";
};

/** How much of the top of the viewport the header row covers: its bottom edge if it's pinned
 *  (fixed or sticky), else 0, since it scrolls away with the page. */
function topBarInset() {
  const bar = document.querySelector("body > header, header");
  if (!bar) return 0;
  const position = getComputedStyle(bar).position;
  return position === "fixed" || position === "sticky" ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
}

/** The drop box's message's height with its margin: 0 when there's none. */
function dropMessageHeight() {
  const box = document.getElementById(REJECTION);
  return box ? box.offsetHeight + parseFloat(getComputedStyle(box).marginTop) : 0;
}

/** The drop box's one message. Both kinds are alike but for the width (above). Empty, it takes
 *  no room, so the box's padding stays even. role="alert" is always there, so a message is heard
 *  when it lands; back from a read it also takes focus (a focus-target: no ring). Red (error,
 *  docs/decisions/color.md), text only, centered. */
function DropMessage({ message }: { message: DropMessageProps | null }) {
  return (
    <div
      id={REJECTION}
      role="alert"
      tabIndex={-1}
      className={cx(
        "focus-target flex w-full max-w-lede justify-center text-failure text-error",
        message?.kind === "read" && "sm:max-w-failure",
        message && DROP_GAP,
      )}
    >
      {message ? <p className={cx("text-center", fadeIn)}>{message.text}</p> : null}
    </div>
  );
}

function Samples(p: ScreenProps) {
  const keys = usePasteKeys();
  const input = useRef<HTMLInputElement>(null);

  const reading = p.stage.kind === "reading" ? p.stage : null;
  if (reading) {
    // The read: only the Loader and its words, centered on the viewport's height (Adi,
    // 2026-11-26), placed as the Loader after the last answer is (Questions.tsx). A fixed layer
    // the height of the dynamic viewport (h-dvh, so a phone's browser bars don't shift it), not
    // the space under the header, so the header row above and the panel's bar below don't pull it
    // off center; it takes no pointer events, so the header stays usable.
    return (
      <main
        className={cx(
          fadeOut,
          "pointer-events-none fixed inset-x-0 top-0 flex h-dvh flex-col items-center justify-center px-gutter",
          reading.leaving && "opacity-0",
        )}
      >
        <div className={cx(fadeIn, "h-full w-full")}>
          <Progress stage={reading} />
        </div>
      </main>
    );
  }

  const hot = p.drag === "image" || p.drag === "unknown";
  const choose = () => input.current?.click();

  return (
    <main className="flex w-full flex-col">
      <div
        className={cx("mx-auto flex w-full max-w-page flex-col items-center px-gutter pt-page-start pb-section", TOP_GAP[p.topGap] && "side:pt-(--top-gap)")}
        style={TOP_GAP[p.topGap] ? ({ "--top-gap": TOP_GAP[p.topGap] } as CSSProperties) : undefined}
      >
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
        {/* Phones (under 640px, sm: — the breakpoint of the 38px Choose file and the 18px
            logos, choose-height.css and logo-row.css) have their own words (Adi, 2026-11-26).
            The other version is display: none (hidden), so a screen reader hears only one. */}
        <p className="mt-stack max-w-lede text-center text-lede text-pretty text-ink-muted">
          <span className="sm:hidden">
            Add a screenshot or photo of a chart below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t.
          </span>
          <span className="hidden sm:inline">
            <ByPointer
              touch={p.touch}
              fine={`Copy a chart from Slack, an email or a deck and press ${keys}, or drop a chart in the box below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t.`}
              coarse="Take a screenshot of the chart, then choose it below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t."
            />
          </span>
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
            hot ? "border-solid border-focus bg-primary" : "border-line",
          )}
        >
          <UploadIcon />
          {/* The line doesn't change while something is over the window (Adi, 2026-11-26): an
              image's drag shows in the edge and fill, a non-image's in the browser's no-drop
              cursor; "Drop it to read it" and "Only an image can be read" are gone. */}
          <p id="drop-line" className="mt-4 text-heading text-ink">
            {p.drag ? (
              "Drop a chart image here"
            ) : (
              <ByPointer touch={p.touch} fine="Drop a chart image here" coarse="Choose a chart image" />
            )}
          </p>
          <p id="drop-formats" className={cx(DROP_LINE_GAP, "text-caption text-ink-muted")}>
            {FORMATS}
          </p>
          <div className={DROP_GAP} data-choose-file>
            {/* The pale-blue primary (Adi, 2026-11-24, when it was named secondary: the screen
                has no loud button). Its phone height is 38px, as from 640px, with a 44px tap
                area (choose-height.css). */}
            <Button size="action" onClick={choose}>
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
          {/* The message, under the button (DropMessage). */}
          <DropMessage message={p.message} />
        </div>

        {/* The samples. Above them, "Try a sample" at the left and the sources' logos at the
            right, centered on each other, at every width (on phones too since Adi, 2026-11-25:
            at 360px the logos fit beside the overline, at least 12px from it).
            The logos (Adi, 2026-11-25) are EIA, BLS, Pew Research Center and Our World in Data,
            in that order, in ink-muted, the gray "Charts by" used (recolored, Adi's call:
            decisions/color.md; SourceLogos.tsx; OWID's bar a step darker, logo-shade; EIA a
            little softer, logo-soft), 18px tall on phones and 20px from 640px, 14px apart (see
            SOURCES).
            The row is one image to a screen reader, named for all four; each chart's own source
            and licence is in its name too. */}
        <section aria-labelledby="samples-heading" className="mt-block flex w-full max-w-headline flex-col">
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            <Overline as="h2" id="samples-heading">
              Try a sample
            </Overline>
            {/* The workbench's drawn and failure sets have no sources, so no logos. */}
            {p.logos ? (
              <div role="img" aria-label={SOURCES_NAME} className="flex items-center gap-3.5 text-ink-muted"
                data-logo-row
              >
                {SOURCES.map((id) => (
                  // EIA in logo-soft: its solid strokes looked darker than OWID's box in ink-muted.
                  // OWID's box in logo-box: ink-muted in light, EIA's 0.754 in dark (2026-11-27).
                  <SourceLogo
                    key={id}
                    id={id}
                    className={cx(id === "eia" && "text-logo-soft", id === "owid" && "text-logo-box")}
                  />
                ))}
              </div>
            ) : null}
          </div>
          <ul className="mt-6 grid w-full grid-cols-1 items-start gap-6 sm:grid-cols-2 side:grid-cols-3">
            {p.samples.map((s, i) => (
              // Nine fill 3 × 3 from 1024px and a single column of nine on phones (Adi,
              // 2026-11-26). On tablets (two columns, 640 to 1023px) the last (reservoir level in
              // the drawn set, OWID tobacco use in the others) is hidden, not removed, for a
              // clean 2 × 4.
              <li key={s.id} className={cx(i === 8 && "sm:hidden side:block")}>
                <button
                  type="button"
                  onClick={() => p.onSample(s)}
                  aria-label={`Sample chart: ${("chart" in s.reading && s.reading.chart?.title) || s.name}. ${s.credit}.`}
                  className="flex w-full cursor-pointer rounded-chart"
                >
                  {/* A Recreated chart has a dark version too: both are in the tile, and
                      theme-image.css shows the one that fits the theme, so a theme switch
                      swaps it at once. */}
                  {[s.image, s.imageDark].map((image, dark) =>
                    image ? (
                      <NextImage
                        key={dark}
                        src={image}
                        alt=""
                        // design-lint-allow: next/image builds its srcset from pixel widths (a third of the 900px column)
                        sizes="(min-width: 1024px) 284px, (min-width: 640px) 50vw, 100vw"
                        loading="eager"
                        className={cx(
                          "chart-edge block h-auto w-full rounded-chart object-contain",
                          // The dark version is a dark chart: its edge is line (dark-chart, 2026-11-26).
                          s.imageDark && (dark ? "theme-dark-image dark-chart" : "theme-light-image"),
                        )}
                      />
                    ) : null,
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
