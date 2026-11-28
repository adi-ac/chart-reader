"use client";
// The questions page and the reading, after the paste screen (PasteFlow.tsx). Started as a copy
// of src/app/test-questions/QuestionsFlow.tsx, changed in four ways: the header row is the
// page's (so it never remounts after the paste); the image is whatever was pasted ({ src, width,
// height }, a blob URL); the whole page fades in from the reading step (300ms, ease-fade), as the
// reading does after the loader; and "Read another chart" goes back to the paste screen.
// Everything else (focus, keys, the handoff into the reading) is QuestionsFlow's.
import type { StaticImageData } from "next/image";
import { type KeyboardEvent, type MouseEvent, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeftIcon,
  Button,
  ChartFigure,
  ChartSpotlight,
  LOADER_LOOP_MS,
  LOADER_STAGGER_MS,
  Loader,
  Stepper,
} from "@/components/ui";
import { cx } from "@/components/ui/cx";
import type { ChartReading } from "@/lib/reading/contract";
import { type Answer, type Answers, type MarkAvoid, chartAlt, chipWords, toQuestionScreens, toReadingScreen } from "@/lib/reading/screen";
import type { ReadSchedule } from "@/lib/read/timing";
import { type ReadingProgress, ReadingView } from "./ReadingView";
import { DownloadReading } from "./DownloadReading";
import { renderReadingImage } from "@/lib/reading/image/render";
import { imageContent } from "@/lib/reading/image/select";

// The handoff's timing (2026-11-23).
// The reading's fade in, 300ms, is the animate-fade-in token (globals.css); the exits match it.
const EXIT_MS = 210; // 0.7 of the fade in: leaving is quicker than arriving (duration-210 below)
const LOOPS = 2;
const LOADER_MS = LOOPS * LOADER_LOOP_MS + LOADER_STAGGER_MS; // 3300: the last bar ends its second cycle
const LOADER_WORDS = "Putting your reading together";

// "early": a streamed read's reading, filling in, before its questions are written (stream, below).
type Phase = "early" | "questions" | "leaving" | "loader" | "loader-leaving" | "reading";
type Event = { kind: "answer" | "back" | "ready"; index: number };

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

/** Scrolls the least distance that brings [top, bottom] (window px) into view. */
function reveal(top: number, bottom: number, reduced: boolean) {
  const margin = 16;
  let dy = 0;
  if (bottom > window.innerHeight - margin) dy = bottom - (window.innerHeight - margin);
  if (top - dy < margin) dy = top - margin;
  if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: reduced ? "auto" : "smooth" });
}

// Leaving fades out at the exit's speed; arriving fades in over the fade.
const fadeOut = "transition-opacity duration-210 ease-fade motion-reduce:transition-none";
const fadeIn = "animate-fade-in motion-reduce:animate-none";


// Whether the page is dark: data-theme on <html> when it's set, else the system's setting
// (components/theme). Recreated charts have a dark version, picked with it, so the chart swaps
// when the theme does. The server renders light.
const subscribeDark = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    mq.removeEventListener("change", cb);
    observer.disconnect();
  };
};
const isDark = () => {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "dark" || (t !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
};
const useDark = () => useSyncExternalStore(subscribeDark, isDark, () => false);

export function Questions({
  reading,
  image: lightImage,
  imageDark,
  avoid,
  onAnother,
  stream,
}: {
  reading: ChartReading;
  // A prototype on /proto/paste only (2026-11-28, docs/decisions/reading.md, "Where a read's time
  // goes"): call 2 played as if streamed, from the read's start. The reading opens as soon as call
  // 1 is done and fills in as call 2 writes; a reading with questions turns into the questions page
  // once they're written, and back into the reading, still filling in, after the last answer.
  stream?: { startedAt: number; schedule: ReadSchedule };
  // "Read another chart": back to the paste screen (PasteFlow).
  onAnother?: () => void;
  image: StaticImageData;
  // The chart's printed text, where it's known (Recreated): the reading's marks keep off it.
  avoid?: MarkAvoid;
  // A Recreated chart's dark version: the same size and layout, so every region still lines up.
  imageDark?: StaticImageData;
}) {
  const dark = useDark();
  const image = dark && imageDark ? imageDark : lightImage;
  // The dark version's marks rest on its dark fill (dark-chart, 2026-11-26).
  const imageTone = dark && imageDark ? "dark" : "light";
  const questions = toQuestionScreens(reading);
  const reduced = useReducedMotion();
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  // A reading that asks nothing goes straight to the reading (PRODUCT.md, The flow).
  const [phase, setPhase] = useState<Phase>(questions.length === 0 ? "reading" : stream ? "early" : "questions");
  // A streamed read's clock: ms since the read started, ticking until the reading is complete.
  const [elapsed, setElapsed] = useState(() => (stream ? Date.now() - stream.startedAt : Infinity));
  useEffect(() => {
    if (!stream) return;
    const tick = window.setInterval(() => {
      const now = Date.now() - stream.startedAt;
      setElapsed(now);
      // The questions page opens once its questions are written.
      if (now >= stream.schedule.questionsMs) setPhase((p) => (p === "early" ? "questions" : p));
      if (now >= stream.schedule.doneMs) window.clearInterval(tick);
    }, 200);
    return () => window.clearInterval(tick);
  }, [stream]);
  const progress: ReadingProgress | undefined = stream
    ? {
        headline: elapsed >= stream.schedule.headlineMs,
        claims: stream.schedule.claimsMs.filter((t) => t <= elapsed).length,
        limits: stream.schedule.limitsMs.filter((t) => t <= elapsed).length,
        done: elapsed >= stream.schedule.doneMs,
      }
    : undefined;
  const [event, setEvent] = useState<Event | null>(null);
  const chartBox = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const focusTo = useRef<"choice" | "heading">("heading");

  const answered = questions.filter((q) => q.id in answers).length;
  const done = answered === questions.length;
  // The open question; after the last answer it stays on screen while the page fades out.
  const question = questions[Math.min(answered, questions.length - 1)];
  const leaving = phase !== "questions";

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // The handoff, timed from the tap. Under reduced motion the fades take no time.
  const handoff = () => {
    const out = reduced ? 0 : EXIT_MS;
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setPhase("leaving");
    at(out, () => setPhase("loader"));
    at(out + LOADER_MS, () => setPhase("loader-leaving"));
    at(out + LOADER_MS + out, () => {
      setPhase("reading");
      setEvent({ kind: "ready", index: questions.length });
    });
  };

  const answer = (a: Answer, viaKeyboard: boolean) => {
    if (done || !question) return;
    focusTo.current = viaKeyboard ? "choice" : "heading";
    const next = { ...answers, [question.id]: a };
    setAnswers(next);
    setEvent({ kind: "answer", index: answered });
    if (Object.keys(next).length === questions.length) handoff();
  };

  const back = (e: MouseEvent<HTMLButtonElement>) => {
    if (answered === 0 || done) return;
    focusTo.current = e.detail === 0 ? "choice" : "heading";
    const previous = questions[answered - 1];
    setAnswers((p) => Object.fromEntries(Object.entries(p).filter(([id]) => id !== previous.id)));
    setEvent({ kind: "back", index: answered - 1 });
  };

  // Focus when a question opens (see Focus, above).
  useEffect(() => {
    if (focusTo.current === "heading") heading.current?.focus({ preventScroll: true });
    else block.current?.querySelector<HTMLButtonElement>("[data-choice]")?.focus({ preventScroll: true });
  }, [question?.id]);

  // During the handoff focus moves with it, with no ring: the Loader, then the reading's header.
  useEffect(() => {
    if (phase === "loader") loaderRef.current?.focus({ preventScroll: true });
    if (phase === "reading" || phase === "early") {
      window.scrollTo({ top: 0 });
      readingRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  // When a question opens, bring its region and the question under the chart into view.
  useLayoutEffect(() => {
    const box = chartBox.current?.getBoundingClientRect();
    if (!box || !block.current || !question) return;
    reveal(box.top + question.spotlight.y * box.height - 6, block.current.getBoundingClientRect().bottom, reduced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id]);

  // The keys in the choices: the arrows move focus through the choices and Skip (wrapping),
  // Escape skips. Enter and Space are the buttons' own.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      answer("skipped", true);
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...(e.currentTarget.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
  };

  let main;
  if (phase === "loader" || phase === "loader-leaving") {
    // The Loader, alone, centered on the viewport's height, as the read's is (Flow.tsx, Adi,
    // 2026-11-26): a fixed layer h-dvh tall that takes no pointer events.
    main = (
      <main className="pointer-events-none fixed inset-x-0 top-0 flex h-dvh flex-col items-center justify-center px-gutter">
        <div className={cx(fadeOut, phase === "loader-leaving" && "opacity-0")}>
          <div className={fadeIn}>
            <Loader ref={loaderRef}>{LOADER_WORDS}</Loader>
          </div>
        </div>
      </main>
    );
  } else if (phase === "reading" || phase === "early") {
    // An answer other than the best guess would change the claims' values, which only a re-read
    // can do (gaps.md, "A different answer needs a re-read"). Until that's built, those
    // questions go to the reading as skipped: their notes stay on the best guess, unconfirmed,
    // and a line under the chart says so.
    const offGuess = questions.filter((q) => {
      const a = answers[q.id];
      return a && a !== "skipped" && a.choiceId !== q.bestGuess.id;
    });
    const screenAnswers: Answers = Object.fromEntries(
      Object.entries(answers).map(([id, a]) => [id, offGuess.some((q) => q.id === id) ? "skipped" : a]),
    );
    const result = toReadingScreen(reading, { image, answers: screenAnswers, avoid });
    if (!result.ok) throw new Error(`The reading has no screen: ${result.message}`);
    // "Download reading as image" (copy/): the Full reading card, always light, with the light
    // chart, whatever the page's theme (Adi, 2026-11-27).
    const renderImage = () =>
      renderReadingImage({
        content: imageContent(reading, result.screen),
        theme: "light",
        tone: "light",
        chart: lightImage,
      });
    main = (
      <div className={cx(fadeIn, "flex flex-1 flex-col")}>
        <ReadingView
          reading={result.screen}
          headerRef={readingRef}
          imageTone={imageTone}
          progress={progress}
          note={
            offGuess.length > 0 ? (
              // GAP: a different answer needs a re-read (gaps.md). Until then, this says so.
              <p className="mt-3 text-caption text-ink-muted">
                A different answer needs a re-read, which isn’t built yet, so these notes stay on the best guess, unconfirmed.
              </p>
            ) : null
          }
          actions={
            <>
              <DownloadReading render={renderImage} fileName="ChartReader reading.png" />
              {/* Back to the paste screen, empty (2026-11-28; gaps.md, item 14). */}
              <Button variant="text" size="action" width="full-on-phone" onClick={onAnother}>
                Read another chart
              </Button>
            </>
          }
        />
      </div>
    );
  } else {
    main = (
      <main className={cx(fadeOut, "flex w-full flex-1 flex-col", leaving && "opacity-0", fadeIn)}>
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pb-page-start sm:pt-6">
          {/* Back and the stepper (see Layout, above). */}
          <div className="relative flex flex-col gap-2 sm:block">
            {/* Pulled left so the arrow's tip starts where "ChartReader" does: 18px under 640px
                (in a 48px button the 14px arrow's tip is 19px in), 14px from 640px (38px). */}
            <div className="flex -ms-4.5 sm:absolute sm:top-0 sm:left-0 sm:-ms-3.5 sm:h-1 sm:items-center">
              <Button variant="text" size="icon" aria-label="Previous question" disabled={answered === 0 || leaving} onClick={back}>
                <ArrowLeftIcon />
              </Button>
            </div>
            <div className="sm:px-12">
              <div className="mx-auto w-full max-w-chart side:max-w-question">
                <Stepper
                  aria-label="Questions"
                  current={answered}
                  steps={questions.map((q) => {
                    const a = answers[q.id];
                    return {
                      label: q.label,
                      answer: a && a !== "skipped" ? q.choices.find((c) => c.id === a.choiceId)?.label : undefined,
                      skipped: a === "skipped",
                    };
                  })}
                />
              </div>
            </div>
          </div>

          <div ref={chartBox} className="mx-auto mt-8 w-full max-w-chart side:max-w-question">
            <ChartFigure layout="side" image={image} imageTone={imageTone} alt={chartAlt(reading.chart)}>
              <ChartSpotlight region={question?.spotlight ?? null} />
            </ChartFigure>
          </div>

          {question ? (
            <div
              ref={block}
              role="group"
              aria-labelledby="question"
              className="mx-auto mt-6 flex w-full max-w-chart flex-col gap-4.5 pt-1.5 sm:mt-8 sm:pt-0 side:max-w-question"
            >
              {/* The page's one heading is the question it's asking. */}
              <h1 ref={heading} id="question" tabIndex={-1} className="focus-target text-heading text-ink max-sm:text-center">
                {question.prompt}
              </h1>
              <div role="group" aria-label="Choices" onKeyDown={onKeyDown} className="flex flex-col gap-inline sm:flex-row sm:flex-wrap sm:items-center">
                {question.choices.map((c) => (
                  <Button
                    key={c.id}
                    data-choice
                    variant="secondary"
                    size="action"
                    width="full-on-phone"
                    onClick={(e) => answer({ choiceId: c.id }, e.detail === 0)}
                  >
                    {c.label}
                  </Button>
                ))}
                <Button variant="text" size="action" width="full-on-phone" aria-keyshortcuts="Escape" onClick={(e) => answer("skipped", e.detail === 0)}>
                  Skip
                </Button>
              </div>
              <p className="text-caption text-ink-muted max-sm:text-center">
                Best guess: {chipWords(question.bestGuess.label)}. Skip goes ahead with it, unconfirmed.
              </p>
            </div>
          ) : null}
        </div>
      </main>
    );
  }

  return (
    <>
      {main}
      <Announcer event={event} questions={questions} answers={answers} />
    </>
  );
}

/** Says what each answer or Back did, what's next, and when the reading is ready. */
function Announcer({
  event,
  questions,
  answers,
}: {
  event: Event | null;
  questions: ReturnType<typeof toQuestionScreens>;
  answers: Record<string, Answer>;
}) {
  let text = "";
  if (event?.kind === "ready") text = "Your reading is ready.";
  else if (event?.kind === "back") text = `Back to question ${event.index + 1} of ${questions.length}.`;
  else if (event?.kind === "answer") {
    const q = questions[event.index];
    const a = q ? answers[q.id] : undefined;
    if (q && a) {
      const what =
        a === "skipped"
          ? `Skipped, so the reading assumes: ${q.bestGuess.label}.`
          : a.choiceId !== q.bestGuess.id
            ? `${q.choices.find((c) => c.id === a.choiceId)?.label}. That needs a re-read, which isn't built yet.`
            : `Confirmed: ${q.bestGuess.label}.`;
      // After the last answer the Loader says its own words (role="status").
      const next = event.index + 1 < questions.length ? ` Question ${event.index + 2} of ${questions.length}.` : "";
      text = `${what}${next}`;
    }
  }
  return (
    <p aria-live="polite" className="sr-only">
      {text}
    </p>
  );
}
