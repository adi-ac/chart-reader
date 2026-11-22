"use client";
// PROTOTYPE (2026-11-22): /proto/questions, the questions as a page of their own: Stage from
// /proto/spotlight, picked by Adi on 2026-11-22, presented differently. Top to bottom: the
// header row, a stepper (one segment per question), the chart with the Stage spotlight, and
// the question under it. No overline, headline, subheading or notes: the reading comes
// after. After the last answer or Skip it goes to /proto/questions/reading with the answers
// in the URL. Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChartFigure, NavBar, StatusChip } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { chartAlt, chipWords } from "@/lib/reading/screen";
import { type ProtoAnswer, STAND_IN_ID, answersToSearch, protoReading } from "./reading";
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

  const answer = (a: ProtoAnswer) => {
    if (done) return;
    const next = { ...answers, [question.id]: a };
    setAnswers(next);
    setLast(question.id);
    if (Object.keys(next).length === questions.length) {
      // A forced ?theme= comes along, so the reading opens in the same mode.
      const theme = new URLSearchParams(window.location.search).get("theme");
      router.push(`/proto/questions/reading?${answersToSearch(next)}${theme ? `&theme=${encodeURIComponent(theme)}` : ""}`);
    }
  };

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
            </ChartFigure>
          </div>

          {/* The question: as wide as the chart and centered under it, its text on the
              chart's left edge. */}
          <div ref={block} role="group" aria-labelledby="prompt" className="mx-auto mt-block flex w-full max-w-chart flex-col gap-4">
            {answered > 0 ? (
              <ul aria-label="Answered" className="flex flex-col gap-2">
                {questions
                  .filter((q) => q.id in answers)
                  .map((q) => (
                    <li key={q.id} className="proto-fade-in flex">
                      <Receipt question={q} answer={answers[q.id]} />
                    </li>
                  ))}
              </ul>
            ) : null}
            <div className="flex flex-col gap-1">
              {question.id === STAND_IN_ID ? <p className="text-label text-ink-muted">Stand-in, made up for this prototype</p> : null}
              {/* The page's one heading is the question it's asking. */}
              <h1 id="prompt" className="text-heading text-ink">
                {question.prompt}
              </h1>
            </div>
            <Choices question={question} onPick={(id) => answer({ choiceId: id })} onSkip={() => answer("skipped")} />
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

function Receipt({ question, answer }: { question: (typeof questions)[number]; answer: ProtoAnswer }) {
  if (answer === "skipped") return <StatusChip kind="unconfirmed">Skipped, so unconfirmed: {chipWords(bestGuess(question).label)}</StatusChip>;
  if (answer.choiceId !== question.bestGuessChoiceId) return <StatusChip kind="unconfirmed">Unconfirmed: needs a re-read</StatusChip>;
  return <StatusChip kind="confirmed">Confirmed: {chipWords(bestGuess(question).label)}</StatusChip>;
}

/**
 * One segment per question: a 4px line with "Question 1", "Question 2"… under it, side by side
 * 8px apart, as wide as the chart (560px) and centered, the full content width on phones.
 * Answered and current lines are on-secondary (the secondary button's label sky); upcoming
 * ones are line, the hairline gray. The current label is on-secondary, the others ink-muted.
 * An ordered list with aria-current="step", so a screen reader hears "Question 2, current
 * step, 2 of 3".
 */
function Stepper({ current, answers }: { current: number; answers: Record<string, ProtoAnswer> }) {
  return (
    <ol aria-label="Questions" className="mx-auto flex w-full max-w-chart gap-2">
      {questions.map((q, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        return (
          <li key={q.id} aria-current={state === "current" ? "step" : undefined} className="flex min-w-0 flex-1 flex-col gap-2">
            <span
              aria-hidden="true"
              className={cx(
                // GAP: no radius token for a stepper; rounded-chip is the status chip's full pill.
                "h-1 rounded-chip transition-colors duration-150 ease-out motion-reduce:transition-none",
                state === "upcoming" ? "bg-line" : "bg-on-secondary",
              )}
            />
            <span
              className={cx(
                "text-label transition-colors duration-150 ease-out motion-reduce:transition-none",
                state === "current" ? "text-on-secondary" : "text-ink-muted",
              )}
            >
              Question {i + 1}
              {state === "done" ? <span className="sr-only">{answers[q.id] === "skipped" ? ", skipped" : ", answered"}</span> : null}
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
