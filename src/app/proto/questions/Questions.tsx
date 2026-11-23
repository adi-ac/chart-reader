"use client";
// PROTOTYPE (2026-11-22): /proto/questions, the questions as a page of their own: Stage from
// /proto/spotlight, picked by Adi on 2026-11-22, presented differently. Top to bottom: the
// header row; Back and a stepper (one segment per question); the chart with the Stage
// spotlight; and the question under it. No overline, headline, subheading or notes: the
// reading comes after. Delete src/app/proto with the prototype.
//
// HANDOFF (2026-11-23): what happens after the last answer is the handoff picker's (Harness.tsx,
// handoff.ts for the timing). The picker opens on question 3, questions 1 and 2 answered.
// - navigate (Today): to /proto/questions/reading, the answers in the URL.
// - loader-page: the page fades out (the exit), the loader fills it for its loops, fades out,
//   and the /test-screen reading fades in (ReadingMain).
// - in-place: the question block and the stepper fade out and the wash lifts off the chart;
//   the reading's header (where the question was), the chart's marks and caption, the notes
//   and the action bar fade in around the chart, which doesn't move.
// - loader-in-place: as in-place, but the loader takes the question's place for its loops
//   first.
//
// Layout: one column, top-aligned under the header row: 560px (max-w-chart) up to 1024px and
// 618px from 1024px (max-w-lede's 620, narrowed in questions.css so the question block's 18px
// gaps still fit at 1280 × 800), where the chart grows to fill it; it fits without scrolling
// at 1280 × 800 and 1440 × 900. The question block: 18px (spacing 4.5) from the heading to
// the choices and from the choices to the best-guess line (Adi, 2026-11-22; was 16px). The header row → the Back / stepper row: nothing
// under 640px (Back's own 48px box gives the room), 24px (spacing 6) from 640px. Under 640px
// Back has its own row over the stepper, 8px above it.
//
// GAPS: stepper → chart and chart → question are set so what the eye sees is equal, measured
// from ink, not boxes (a pixel scan at 2x, 2026-11-22): the stepper's lowest ink (its labels
// under 640px, 2.3px above the box; its answer line from 640px, 3.6px above), the chart
// image's edge, and the question heading's first ink (5.0px under its box under 640px, 4.1px
// from 640px; 4.9 at 768).
// - From 640px: 32px (spacing 8) and 32px, which read 35.6px and 36.1px (36.9 at 768).
// - Under 640px: 32px (spacing 8) and 30px (spacing 6 + 1.5), which read 34.3px and 35.0px.
// On question 1 the answer line is still empty, so from 640px the top gap reads about 20px
// more until the first answer.
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChartFigure, MarkPairs, NavBar, ReadingHeader } from "@/components/ui";
import { BackButton } from "./BackButton";
import { cx } from "@/components/ui/cx";
import { chartAlt, chipWords, toReadingScreen } from "@/lib/reading/screen";
import { timing } from "./handoff";
import { Loader } from "./Loader";
import { type ProtoAnswer, answersToSearch, forScreen, protoReading } from "./reading";
import { ChartCaption, ChartMarks, Notes, OffGuessNote, ReadingActions, ReadingMain } from "./ReadingParts";
import { Choices, Cutout, bestGuess, revealBand, useReducedMotion, useSpot } from "./spotlight";
import "./questions.css";

const questions = protoReading.questions;

type Event = { kind: "answer" | "back"; id: string; n: number };
export type Handoff = "navigate" | "loader-page" | "in-place" | "loader-in-place";
type Phase = "questions" | "leaving" | "loader" | "loader-leaving" | "reading";

// Opening on question 3: questions 1 and 2 answered with their best guesses.
const openOnLast: Record<string, ProtoAnswer> = Object.fromEntries(
  questions.slice(0, -1).map((q) => [q.id, { choiceId: q.bestGuessChoiceId }]),
);

export function Questions({
  image,
  handoff = "navigate",
  startOnLast = false,
  autoAnswer = false,
  variant = 1,
}: {
  image: StaticImageData;
  handoff?: Handoff;
  startOnLast?: boolean;
  /** Answers the open question with its best guess after 600ms: the picker's replay (R). */
  autoAnswer?: boolean;
  /** The picker's variant, carried to the reading route by Today. */
  variant?: number;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [answers, setAnswers] = useState<Record<string, ProtoAnswer>>(startOnLast ? openOnLast : {});
  const [event, setEvent] = useState<Event | null>(null);
  const [phase, setPhase] = useState<Phase>("questions");
  const [words, setWords] = useState("");
  const svg = useRef<SVGSVGElement | null>(null);
  const block = useRef<HTMLDivElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const readingRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<number[]>([]);
  // Where focus goes when a question opens, after an answer, Skip or Back: its best guess
  // when that came from the keyboard (Enter, Space or Escape), ring included, so focus stays
  // where the keys are; its heading after a click or tap, with no ring, so a screen reader
  // reads the question and Tab goes on to the choices. The page opens on the heading too.
  const focusTo = useRef<"choice" | "heading">("heading");

  const answered = questions.filter((q) => q.id in answers).length;
  const done = answered === questions.length;
  // The open question; once all are answered, the last one stays on screen while the reading loads.
  const question = questions[Math.min(answered, questions.length - 1)];
  const spot = useSpot(question.spotlight);
  const inPlace = handoff === "in-place" || handoff === "loader-in-place";
  const leaving = phase !== "questions";

  const { screenAnswers, offGuess } = forScreen(answers);
  const result = done ? toReadingScreen(protoReading, { image, answers: screenAnswers }) : null;
  const screen = result?.ok ? result.screen : null;

  const measure = useCallback(
    (el: SVGSVGElement | null) => {
      svg.current = el;
      spot.measure(el);
    },
    [spot.measure], // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  // The handoff, timed from the panel's values as they stand at the tap (handoff.ts).
  const startHandoff = (next: Record<string, ProtoAnswer>) => {
    (window as unknown as { __protoTap?: number }).__protoTap = performance.now();
    if (handoff === "navigate") {
      // A forced ?theme= comes along, so the reading opens in the same mode.
      const theme = new URLSearchParams(window.location.search).get("theme");
      router.push(
        `/proto/questions/reading?${answersToSearch(next)}&v=${variant}${theme ? `&theme=${encodeURIComponent(theme)}` : ""}`,
      );
      return;
    }
    const t = timing();
    setWords(t.words);
    setPhase("leaving");
    if (handoff === "in-place") {
      at(t.exit, () => setPhase("reading"));
      return;
    }
    at(t.exit, () => setPhase("loader"));
    at(t.exit + t.loader, () => setPhase("loader-leaving"));
    at(t.exit * 2 + t.loader, () => setPhase("reading"));
  };

  const answer = (a: ProtoAnswer, viaKeyboard: boolean) => {
    if (done) return;
    focusTo.current = viaKeyboard ? "choice" : "heading";
    const next = { ...answers, [question.id]: a };
    setAnswers(next);
    setEvent({ kind: "answer", id: question.id, n: (event?.n ?? 0) + 1 });
    if (Object.keys(next).length === questions.length) startHandoff(next);
  };

  // The picker's replay: the last answer again, as a tap.
  useEffect(() => {
    if (!autoAnswer) return;
    const t = window.setTimeout(() => {
      block.current?.querySelector<HTMLButtonElement>("[data-choice]")?.click();
    }, 600);
    return () => window.clearTimeout(t);
  }, [autoAnswer]);

  // Back reopens the previous question and takes its answer off the stepper. A click from
  // Enter or Space has detail 0; a mouse click or a tap, 1 or more.
  const back = (e: MouseEvent<HTMLButtonElement>) => {
    if (answered === 0 || done) return;
    focusTo.current = e.detail === 0 ? "choice" : "heading";
    const previous = questions[answered - 1];
    setAnswers((p) => Object.fromEntries(Object.entries(p).filter(([id]) => id !== previous.id)));
    setEvent({ kind: "back", id: previous.id, n: (event?.n ?? 0) + 1 });
  };

  useEffect(() => {
    if (focusTo.current === "heading") heading.current?.focus({ preventScroll: true });
    else block.current?.querySelector<HTMLButtonElement>("[data-choice]")?.focus({ preventScroll: true });
  }, [question.id]);

  // During the handoff focus moves with it, with no ring: onto the loader, then the reading's
  // header, so it never falls back to the page.
  useEffect(() => {
    if (phase === "loader") loaderRef.current?.focus({ preventScroll: true });
    if (phase === "reading") {
      if (handoff === "loader-page") window.scrollTo({ top: 0 });
      readingRef.current?.focus({ preventScroll: true });
    }
  }, [phase, handoff]);

  // When a question opens, bring its region and the question under the chart into view.
  useLayoutEffect(() => {
    if (!spot.size || !svg.current || !block.current) return;
    const top = svg.current.getBoundingClientRect().top + question.spotlight.y * spot.size.h - 6;
    revealBand(top, block.current.getBoundingClientRect().bottom, reduced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, spot.size !== null]);

  const readingHere = inPlace && phase === "reading" && screen;
  const showLoaderHere = handoff === "loader-in-place" && (phase === "loader" || phase === "loader-leaving");

  let main;
  if (handoff === "loader-page" && (phase === "loader" || phase === "loader-leaving")) {
    // The full-page loader, centered in the window under the header row.
    main = (
      <main className="flex w-full flex-1 flex-col items-center justify-center px-gutter pb-section">
        <div className="proto-h-out" data-out={phase === "loader-leaving" || undefined}>
          <div className="proto-h-in">
            <Loader words={words} loaderRef={loaderRef} />
          </div>
        </div>
      </main>
    );
  } else if (handoff === "loader-page" && phase === "reading" && screen) {
    main = (
      <div className="proto-h-in flex flex-1 flex-col">
        <ReadingMain screen={screen} offGuess={offGuess.length > 0} headerRef={readingRef} />
      </div>
    );
  } else {
    main = (
      <main
        className={cx("flex w-full flex-1 flex-col", handoff === "loader-page" && "proto-h-out")}
        data-out={(handoff === "loader-page" && leaving) || undefined}
      >
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pb-page-start sm:pt-6">
          <MarkPairs>
            {/* Back and the stepper. Under 640px, Back on its own row, then the stepper. From
                640px, Back sits at the content column's left edge, its center on the stepper's
                line, and the stepper keeps 48px clear either side of it (centered, as wide as
                the column). In place, they fade out with the question and keep their space, so
                the chart doesn't move. */}
            <div
              className={cx("proto-h-out relative flex flex-col gap-2 sm:block", readingHere && "invisible")}
              data-out={(inPlace && leaving) || undefined}
            >
              {/* Pulled left so the arrow's tip starts where "ChartReader" does: 18px under
                  640px (in a 48px button the 14px arrow's tip is 19px in), 14px from 640px (38px). */}
              <div className="flex -ms-4.5 sm:absolute sm:top-0 sm:left-0 sm:-ms-3.5 sm:h-1 sm:items-center">
                <BackButton disabled={answered === 0 || leaving} onClick={back} />
              </div>
              <div className="sm:px-12">
                <Stepper current={answered} answers={answers} />
              </div>
            </div>

            {/* proto-questions-figure: the image's own 12% edge is off here (questions.css). */}
            <div className="proto-questions-figure proto-col mx-auto mt-8 w-full max-w-chart side:max-w-lede">
              <ChartFigure
                layout="side"
                image={image}
                alt={chartAlt(protoReading.chart)}
                caption={
                  readingHere ? (
                    <span className="proto-h-in">
                      <ChartCaption />
                    </span>
                  ) : undefined
                }
              >
                <Cutout rect={spot.rect} size={spot.size} measure={measure} lifted={inPlace && leaving} />
                {/* The chart's edge, over the wash, so the wash doesn't fade it: the same hairline
                    as chart-edge, at #181818 10% (PROPOSED, questions.css). */}
                <span aria-hidden="true" className="proto-chart-edge pointer-events-none absolute inset-0 rounded-chart" />
                {readingHere ? (
                  <div className="proto-h-in absolute inset-0">
                    <ChartMarks screen={readingHere} />
                  </div>
                ) : null}
              </ChartFigure>
            </div>

            {readingHere ? (
              <>
                {/* In place, the reading's header takes the question's place under the chart. */}
                <div className="proto-col mx-auto mt-6 w-full max-w-chart pt-1.5 sm:mt-8 sm:pt-0 side:max-w-lede">
                  <div ref={readingRef} tabIndex={-1} data-reading-header className="proto-h-in proto-question-heading">
                    <ReadingHeader
                      overline={readingHere.overline}
                      headline={readingHere.headline}
                      subheading={readingHere.subheading ?? undefined}
                    />
                    {offGuess.length > 0 ? <OffGuessNote /> : null}
                  </div>
                </div>
                <div className="proto-h-in mt-section">
                  <Notes screen={readingHere} />
                </div>
              </>
            ) : showLoaderHere ? (
              // Loader in place: under the chart, where the question was, centered.
              <div className="proto-col mx-auto mt-6 flex w-full max-w-chart justify-center pt-1.5 sm:mt-8 sm:pt-0 side:max-w-lede">
                <div className="proto-h-out" data-out={phase === "loader-leaving" || undefined}>
                  <div className="proto-h-in">
                    <Loader words={words} loaderRef={loaderRef} />
                  </div>
                </div>
              </div>
            ) : (
              /* The question: as wide as the chart and centered under it. From 640px its text
                 starts on the chart's left edge; under 640px the heading and the best-guess line
                 are centered over and under the full-width choices. */
              <div
                ref={block}
                role="group"
                aria-labelledby="prompt"
                data-out={(inPlace && leaving) || undefined}
                className="proto-h-out proto-col mx-auto mt-6 flex w-full max-w-chart flex-col gap-4.5 pt-1.5 sm:mt-8 sm:pt-0 side:max-w-lede"
              >
                {/* The page's one heading is the question it's asking. It takes focus (tabindex -1)
                    on load and after a click or tap, and never shows a ring (questions.css). */}
                <h1 ref={heading} id="prompt" tabIndex={-1} className="proto-question-heading text-heading text-ink max-sm:text-center">
                  {question.prompt}
                </h1>
                <Choices
                  question={question}
                  onPick={(id, viaKeyboard) => answer({ choiceId: id }, viaKeyboard)}
                  onSkip={(viaKeyboard) => answer("skipped", viaKeyboard)}
                />
                <p className="text-caption text-ink-muted max-sm:text-center">
                  Best guess: {chipWords(bestGuess(question).label)}. Skip goes ahead with it, unconfirmed.
                </p>
              </div>
            )}
          </MarkPairs>
        </div>
        {readingHere ? (
          <div className="proto-h-in">
            <ReadingActions />
          </div>
        ) : null}
      </main>
    );
  }

  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      {main}
      <Announcer event={event} answers={answers} handoff={handoff} ready={phase === "reading"} />
    </>
  );
}

/**
 * One segment per question, three equal columns 8px apart, as wide as the column and
 * centered. Each is a 4px line and "Question 1"… under it, and from 640px the answer line,
 * 4px under the label.
 * - Done: an on-secondary line, "Question 1" in ink at 525, and from 640px the picked answer, or
 *   "Skipped", in ink-muted at the label's size (12px, the type floor), cut to one line with
 *   an ellipsis. That line is reserved under every label from the start, so nothing moves
 *   when an answer lands. Under 640px there's no answer line and no space for it.
 * - Current: an on-secondary line and label, the label at 525.
 * - Upcoming: a line-gray line, its label in ink-muted.
 * An ordered list with aria-current="step", so a screen reader hears "Question 2, current
 * step, 2 of 3", and each done step's full answer after its label, at every width.
 */
function Stepper({ current, answers }: { current: number; answers: Record<string, ProtoAnswer> }) {
  return (
    <ol aria-label="Questions" className="proto-col mx-auto grid w-full max-w-chart grid-cols-3 items-start gap-2 side:max-w-lede">
      {questions.map((q, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        const a = answers[q.id];
        const picked =
          state !== "done" || a === undefined ? null : a === "skipped" ? "Skipped" : q.choices.find((c) => c.id === a.choiceId)!.label;
        return (
          <li key={q.id} aria-current={state === "current" ? "step" : undefined} className="flex min-w-0 flex-col gap-2">
            <span
              aria-hidden="true"
              className={cx(
                // GAP: no radius token for a stepper; rounded-chip is the status chip's full pill.
                "h-1 rounded-chip transition-colors duration-150 ease-out motion-reduce:transition-none",
                state === "upcoming" ? "bg-line" : "bg-on-secondary",
              )}
            />
            {/* 4px (spacing 1) between the label and the answer line from 640px. */}
            <span className="flex min-w-0 flex-col gap-1">
              <span
                className={cx(
                  "text-label transition-colors duration-150 ease-out motion-reduce:transition-none",
                  state === "current" ? "text-on-secondary" : state === "done" ? "text-ink" : "text-ink-muted",
                  // Done and current labels at 525, over text-label's 460 (PROPOSED,
                  // questions.css). Upcoming labels and the answer line stay at 460.
                  state !== "upcoming" && "proto-label-strong",
                )}
              >
                Question {i + 1}
              </span>
              {/* For screen readers, the full answer at every width. */}
              {picked ? <span className="sr-only">{a === "skipped" ? `, ${picked}` : `, answered: ${picked}`}</span> : null}
              {/* On screen from 640px: one line, held whether or not there's an answer yet. */}
              <span aria-hidden="true" className="hidden text-label text-ink-muted sm:block sm:h-lh sm:truncate">
                {picked}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Says what each answer or Back did, and what's next, for screen readers. */
function Announcer({
  event,
  answers,
  handoff,
  ready,
}: {
  event: Event | null;
  answers: Record<string, ProtoAnswer>;
  handoff: Handoff;
  ready: boolean;
}) {
  let text = "";
  const q = questions.find((x) => x.id === event?.id);
  if (ready) {
    text = "Your reading is ready.";
  } else if (event && q && event.kind === "back") {
    text = `Back to question ${questions.indexOf(q) + 1} of ${questions.length}.`;
  } else if (event && q && answers[q.id]) {
    const a = answers[q.id];
    const what =
      a === "skipped"
        ? `Skipped, so the reading assumes: ${bestGuess(q).label}.`
        : a.choiceId !== q.bestGuessChoiceId
          ? `${q.choices.find((c) => c.id === a.choiceId)!.label}. That needs a re-read, which isn't built yet.`
          : `Confirmed: ${bestGuess(q).label}.`;
    const n = Object.keys(answers).length;
    // The loader says its own words (role="status"); Today's route change is announced by Next.
    const next = n < questions.length ? ` Question ${n + 1} of ${questions.length}.` : handoff === "navigate" ? " Opening the reading." : "";
    text = `${what}${next}`;
  }
  return (
    <p aria-live="polite" className="sr-only">
      {text}
    </p>
  );
}
