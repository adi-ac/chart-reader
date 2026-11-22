"use client";
// PROTOTYPE (2026-11-22): /proto/questions, the questions as a page of their own: Stage from
// /proto/spotlight, picked by Adi on 2026-11-22, presented differently. Top to bottom: the
// header row, a stepper (one segment per question), the chart with the Stage spotlight, and
// the question under it. No overline, headline, subheading or notes: the reading comes
// after. After the last answer or Skip it goes to /proto/questions/reading with the answers
// in the URL. Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChartFigure, NavBar } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { chartAlt, chipWords } from "@/lib/reading/screen";
import { type ProtoAnswer, answersToSearch, protoReading } from "./reading";
import { Choices, Cutout, bestGuess, revealBand, useReducedMotion, useSpot } from "./spotlight";
import "./questions.css";

const questions = protoReading.questions;

export function Questions({ image }: { image: StaticImageData }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [answers, setAnswers] = useState<Record<string, ProtoAnswer>>({});
  const [last, setLast] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const block = useRef<HTMLDivElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  // Where focus goes when the next question opens: its best guess after a keyboard answer
  // (Enter, Space or Escape), so the ring stays where the keys are; its heading after a click
  // or tap, so no ring appears, a screen reader reads the new question, and Tab goes on to
  // the choices. The first question opens on its best guess.
  const focusTo = useRef<"choice" | "heading">("choice");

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
    setLast(question.id);
    if (Object.keys(next).length === questions.length) {
      // A forced ?theme= comes along, so the reading opens in the same mode.
      const theme = new URLSearchParams(window.location.search).get("theme");
      router.push(`/proto/questions/reading?${answersToSearch(next)}${theme ? `&theme=${encodeURIComponent(theme)}` : ""}`);
    }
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
      <main className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section">
          <Stepper current={answered} answers={answers} />

          <div className="mt-block">
            <ChartFigure image={image} alt={chartAlt(protoReading.chart)}>
              <Cutout rect={spot.rect} size={spot.size} measure={measure} />
              {/* The chart's edge, over the wash, so the wash doesn't fade it: the same hairline
                  as chart-edge, at #181818 16% (PROPOSED, questions.css). */}
              <span aria-hidden="true" className="proto-chart-edge pointer-events-none absolute inset-0 rounded-chart" />
            </ChartFigure>
          </div>

          {/* The question: as wide as the chart and centered under it, its text on the
              chart's left edge. */}
          <div ref={block} role="group" aria-labelledby="prompt" className="mx-auto mt-block flex w-full max-w-chart flex-col gap-4">
            {/* The page's one heading is the question it's asking. It takes focus (tabindex -1)
                after a click or tap, and never shows a ring (questions.css). */}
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
      <Announcer last={last} answers={answers} />
    </>
  );
}

/**
 * One segment per question, three equal columns 8px apart, as wide as the chart (560px) and
 * centered, the full content width on phones. Each is a 4px line and "Question 1"… under it.
 * - Done: an on-secondary line, "Question 1" in ink, and under it the picked answer, or
 *   "Skipped", in ink-muted at the label's size (12px, the type floor: one step smaller
 *   would be under it). Long answers wrap inside their column.
 * - Current: an on-secondary line and label.
 * - Upcoming: a line-gray line, its label in ink-muted.
 * An ordered list with aria-current="step", so a screen reader hears "Question 2, current
 * step, 2 of 3", and each done step's answer after its label.
 */
function Stepper({ current, answers }: { current: number; answers: Record<string, ProtoAnswer> }) {
  return (
    <ol aria-label="Questions" className="mx-auto grid w-full max-w-chart grid-cols-3 items-start gap-2">
      {questions.map((q, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        const a = answers[q.id];
        const picked = a === undefined ? null : a === "skipped" ? "Skipped" : q.choices.find((c) => c.id === a.choiceId)!.label;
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
            <span className="flex flex-col">
              <span
                className={cx(
                  "text-label transition-colors duration-150 ease-out motion-reduce:transition-none",
                  state === "current" ? "text-on-secondary" : state === "done" ? "text-ink" : "text-ink-muted",
                )}
              >
                Question {i + 1}
              </span>
              {state === "done" && picked ? (
                <span className="text-label text-pretty break-words text-ink-muted">
                  <span className="sr-only">{a === "skipped" ? ", " : ", answered: "}</span>
                  {picked}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Says what each answer did, and what's next, for screen readers. */
function Announcer({ last, answers }: { last: string | null; answers: Record<string, ProtoAnswer> }) {
  let text = "";
  const q = questions.find((x) => x.id === last);
  const a = last ? answers[last] : undefined;
  if (q && a) {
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
