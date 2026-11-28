"use client";
// The questions page and its handoff into the reading (2026-11-22 and 23, from /proto/spotlight
// and /proto/questions; docs/decisions/reading.md, "The spotlight question" and "The handoff").
//
// Top to bottom: the header row; Back and the Stepper; the chart with its ChartSpotlight; the
// question under it. No overline, headline or notes: the reading comes after.
//
// Layout. One column, top-aligned under the header row: 560px (max-w-chart) up to 1024px and
// 618px (max-w-question) from 1024px, where the chart grows to fill it; it fits without
// scrolling at 1280 × 800 and 1440 × 900. The header row → the Back / stepper row: nothing under
// 640px (Back's own 48px box gives the room), 24px (spacing 6) from 640px. Under 640px Back has
// its own row, 8px over the stepper. From 640px Back sits at the column's left edge, its arrow
// lined up with "ChartReader" and centered on the stepper's line, and the stepper keeps 48px
// clear of it either side.
//
// Gaps. Stepper → chart and chart → question are set so what the eye sees is equal, measured
// from ink, not boxes (a pixel scan at 2x, 2026-11-22): the stepper's lowest ink (its labels
// under 640px, 2.3px above its box; its answer line from 640px, 3.6px above), the chart's edge,
// and the question heading's first ink (5.0px under its box under 640px, 4.1px from 640px).
// From 640px, 32px (spacing 8) and 32px, which read 35.6 and 36.1px; under 640px, 32px and 30px
// (spacing 6 + 1.5), which read 34.3 and 35.0px. On question 1 the answer lines are still empty,
// so from 640px the top gap reads about 20px more until the first answer.
//
// The question: an 18px heading (text-heading), the choices and Skip 18px under it (spacing
// 4.5), and the best-guess sentence 18px under them, upright. Under 640px the heading and the
// sentence are centered over and under the full-width choices.
//
// Focus. On load, and after a click or tap, the question's heading (tabindex -1, no ring), so a
// screen reader reads the question and Tab goes on to the choices. After Enter, Space or Escape
// (an answer, Skip or Back from the keyboard), the next question's best guess, ring included.
// A click from Enter or Space has detail 0; a mouse click or a tap, 1 or more.
//
// The handoff (Fullscreen). After the last answer the page fades out (210ms), the Loader runs
// two loops (3.3s), fades out (210ms), and the reading fades in (300ms), all ease-fade, on this
// page: no route change, so no blank page between them. Focus moves onto the Loader, then the
// reading's header, with no ring; "Your reading is ready." is announced. Reduced motion: no
// fades, just the Loader. From the last tap to a readable reading: 4.02s (3.3s).
import type { StaticImageData } from "next/image";
import { type KeyboardEvent, type MouseEvent, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  ArrowLeftIcon,
  Button,
  ChartFigure,
  ChartSpotlight,
  LOADER_LOOP_MS,
  LOADER_STAGGER_MS,
  Loader,
  NavBar,
  Stepper,
} from "@/components/ui";
import { cx } from "@/components/ui/cx";
import type { ChartReading } from "@/lib/reading/contract";
import { type Answer, type Answers, chartAlt, chipWords, toQuestionScreens, toReadingScreen } from "@/lib/reading/screen";
import { ReadingView } from "@/components/app/ReadingView";

// The handoff's timing (2026-11-23).
// The reading's fade in, 300ms, is the animate-fade-in token (globals.css); the exits match it.
const EXIT_MS = 210; // 0.7 of the fade in: leaving is quicker than arriving (duration-210 below)
const LOOPS = 2;
const LOADER_MS = LOOPS * LOADER_LOOP_MS + LOADER_STAGGER_MS; // 3300: the last bar ends its second cycle
const LOADER_WORDS = "Putting your reading together";

type Phase = "questions" | "leaving" | "loader" | "loader-leaving" | "reading";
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

export function QuestionsFlow({ reading, image }: { reading: ChartReading; image: StaticImageData }) {
  const questions = toQuestionScreens(reading);
  const reduced = useReducedMotion();
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  // A reading that asks nothing goes straight to the reading (PRODUCT.md, The flow).
  const [phase, setPhase] = useState<Phase>(questions.length === 0 ? "reading" : "questions");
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
    if (phase === "reading") {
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
    // The Loader, alone, centered in the window under the header row.
    main = (
      <main className="flex w-full flex-1 flex-col items-center justify-center px-gutter pb-section">
        <div className={cx(fadeOut, phase === "loader-leaving" && "opacity-0")}>
          <div className={fadeIn}>
            <Loader ref={loaderRef}>{LOADER_WORDS}</Loader>
          </div>
        </div>
      </main>
    );
  } else if (phase === "reading") {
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
    const result = toReadingScreen(reading, { image, answers: screenAnswers });
    if (!result.ok) throw new Error(`The reading has no screen: ${result.message}`);
    main = (
      <div className={cx(fadeIn, "flex flex-1 flex-col")}>
        <ReadingView
          reading={result.screen}
          headerRef={readingRef}
          note={
            offGuess.length > 0 ? (
              // GAP: a different answer needs a re-read (gaps.md). Until then, this says so.
              <p className="mt-3 text-caption text-ink-muted">
                A different answer needs a re-read, which isn’t built yet, so these notes stay on the best guess, unconfirmed.
              </p>
            ) : null
          }
        />
      </div>
    );
  } else {
    main = (
      <main className={cx(fadeOut, "flex w-full flex-1 flex-col", leaving && "opacity-0")}>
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
            <ChartFigure layout="side" image={image} alt={chartAlt(reading.chart)}>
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
      <NavBar>
        <ThemeToggle />
      </NavBar>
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
