"use client";
// PROTOTYPE (2026-11-22): /proto/questions, the questions as a page of their own: Stage from
// /proto/spotlight, picked by Adi on 2026-11-22, presented differently. Top to bottom: the
// header row; Back and a stepper (one segment per question); the chart with the Stage
// spotlight; and the question under it. No overline, headline, subheading or notes: the
// reading comes after. After the last answer or Skip it goes to /proto/questions/reading with
// the answers in the URL. Delete src/app/proto with the prototype.
//
// Layout: from 640px the stepper, chart and question are one group, centered vertically in
// the window under the header row (it fits without scrolling at 1280 × 800 and up). Stepper → chart 32px (spacing 8),
// chart → question 24px (spacing 6), and at least page-start (24px, 48px from 1024px) above
// and below the group. Under 640px Back has its own row over the stepper, 8px above it.
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChartFigure, NavBar } from "@/components/ui";
import { BackButton } from "./BackButton";
import { cx } from "@/components/ui/cx";
import { chartAlt, chipWords } from "@/lib/reading/screen";
import { type ProtoAnswer, answersToSearch, protoReading } from "./reading";
import { Choices, Cutout, bestGuess, revealBand, useReducedMotion, useSpot } from "./spotlight";
import "./questions.css";

const questions = protoReading.questions;

type Event = { kind: "answer" | "back"; id: string; n: number };

export function Questions({ image }: { image: StaticImageData }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [answers, setAnswers] = useState<Record<string, ProtoAnswer>>({});
  const [event, setEvent] = useState<Event | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const block = useRef<HTMLDivElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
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

  const measure = useCallback(
    (el: SVGSVGElement | null) => {
      svg.current = el;
      spot.measure(el);
    },
    [spot.measure], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const answer = (a: ProtoAnswer, viaKeyboard: boolean) => {
    if (done) return;
    focusTo.current = viaKeyboard ? "choice" : "heading";
    const next = { ...answers, [question.id]: a };
    setAnswers(next);
    setEvent({ kind: "answer", id: question.id, n: (event?.n ?? 0) + 1 });
    if (Object.keys(next).length === questions.length) {
      // A forced ?theme= comes along, so the reading opens in the same mode.
      const theme = new URLSearchParams(window.location.search).get("theme");
      router.push(`/proto/questions/reading?${answersToSearch(next)}${theme ? `&theme=${encodeURIComponent(theme)}` : ""}`);
    }
  };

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

  // When a question opens, bring its region and the question under the chart into view.
  useLayoutEffect(() => {
    if (!spot.size || !svg.current || !block.current) return;
    const top = svg.current.getBoundingClientRect().top + question.spotlight.y * spot.size.h - 6;
    revealBand(top, block.current.getBoundingClientRect().bottom, reduced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, spot.size !== null]);

  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      {/* main fills the window under the header row. From 640px the group centers in it
          (sm:my-auto), and grows past it, scrolling, when the window is too short. Under 640px it
          starts at the top: there a question heading can wrap to two lines, and a centered
          group would move the chart by half a line between questions. */}
      <main className="flex w-full flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter py-page-start sm:my-auto">
          {/* Back and the stepper. Under 640px, Back on its own row, then the stepper. From
              640px, Back sits at the content column's left edge, its center on the stepper's
              line, and the stepper keeps 48px clear either side of it (centered, up to 560px). */}
          <div className="relative flex flex-col gap-2 sm:block">
            {/* Pulled left so the arrow's tip starts where "ChartReader" does: 18px under
                640px (in a 48px button the 14px arrow's tip is 19px in), 14px from 640px (38px). */}
            <div className="flex -ms-4.5 sm:absolute sm:top-0 sm:left-0 sm:-ms-3.5 sm:h-1 sm:items-center">
              <BackButton disabled={answered === 0} onClick={back} />
            </div>
            <div className="sm:px-12">
              <Stepper current={answered} answers={answers} />
            </div>
          </div>

          {/* proto-questions-figure: the image's own 12% edge is off here (questions.css). */}
          <div className="proto-questions-figure mt-8">
            <ChartFigure image={image} alt={chartAlt(protoReading.chart)}>
              <Cutout rect={spot.rect} size={spot.size} measure={measure} />
              {/* The chart's edge, over the wash, so the wash doesn't fade it: the same hairline
                  as chart-edge, at #181818 and the opacity picked in the panel (PROPOSED). */}
              <span aria-hidden="true" className="proto-chart-edge pointer-events-none absolute inset-0 rounded-chart" />
            </ChartFigure>
          </div>

          {/* The question: as wide as the chart and centered under it, its text on the
              chart's left edge. */}
          <div ref={block} role="group" aria-labelledby="prompt" className="mx-auto mt-6 flex w-full max-w-chart flex-col gap-4">
            {/* The page's one heading is the question it's asking. It takes focus (tabindex -1)
                on load and after a click or tap, and never shows a ring (questions.css). */}
            <h1 ref={heading} id="prompt" tabIndex={-1} className="proto-question-heading text-heading text-ink">
              {question.prompt}
            </h1>
            <Choices
              question={question}
              onPick={(id, viaKeyboard) => answer({ choiceId: id }, viaKeyboard)}
              onSkip={(viaKeyboard) => answer("skipped", viaKeyboard)}
            />
            <p className="text-caption text-ink-muted">
              Best guess: {chipWords(bestGuess(question).label)}. Skip goes ahead with it, unconfirmed.
            </p>
          </div>
        </div>
      </main>
      <Announcer event={event} answers={answers} />
    </>
  );
}

/**
 * One segment per question, three equal columns 8px apart, up to 560px and centered. Each is
 * a 4px line and "Question 1"… under it.
 * - Done: an on-secondary line, "Question 1" in ink, and from 640px the picked answer, or
 *   "Skipped", in ink-muted at the label's size (12px, the type floor), cut to one line with
 *   an ellipsis. That line is reserved under every label from the start, so nothing moves
 *   when an answer lands. Under 640px there's no answer line and no space for it.
 * - Current: an on-secondary line and label.
 * - Upcoming: a line-gray line, its label in ink-muted.
 * An ordered list with aria-current="step", so a screen reader hears "Question 2, current
 * step, 2 of 3", and each done step's full answer after its label, at every width.
 */
function Stepper({ current, answers }: { current: number; answers: Record<string, ProtoAnswer> }) {
  return (
    <ol aria-label="Questions" className="mx-auto grid w-full max-w-chart grid-cols-3 items-start gap-2">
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
            <span className="flex min-w-0 flex-col">
              <span
                className={cx(
                  "text-label transition-colors duration-150 ease-out motion-reduce:transition-none",
                  state === "current" ? "text-on-secondary" : state === "done" ? "text-ink" : "text-ink-muted",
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
function Announcer({ event, answers }: { event: Event | null; answers: Record<string, ProtoAnswer> }) {
  let text = "";
  const q = questions.find((x) => x.id === event?.id);
  if (event && q && event.kind === "back") {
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
    text = `${what} ${n === questions.length ? "Opening the reading." : `Question ${n + 1} of ${questions.length}.`}`;
  }
  return (
    <p aria-live="polite" className="sr-only">
      {text}
    </p>
  );
}
