"use client";
// PROTOTYPE (2026-11-22): variant 2, Stage. The chart becomes a stage; the question sits in
// the page under it.
// - Spotlight: the rest of the chart washes toward white (60%), and the region stays clear
//   inside a sky ring, 6px out.
// - The question: in the page's flow under the chart, the chart's width. It never covers the
//   chart and never has to flip. The choices sit in a row from 640px. Under them, what Skip
//   does, in words. Answered questions stay above the open one as receipts.
// - After an answer: the reading assembles. Before the first answer there's only the chart
//   and the question; with it, the headline rises in, and the marks and notes appear. When
//   the last question is answered, the question and its receipts go.
// Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import { useCallback, useLayoutEffect, useRef } from "react";
import { StatusChip } from "@/components/ui";
import { chipWords } from "@/lib/reading/screen";
import { Choices, QuestionLabel, Shell, SpotSvg, bestGuess, revealBand, useFlow, useReducedMotion, useSpot } from "./shared";

export function Stage({ image }: { image: StaticImageData }) {
  const flow = useFlow(image);
  const spot = useSpot(flow.question?.spotlight ?? null);
  const svg = useRef<SVGSVGElement | null>(null);
  const dock = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const measure = useCallback(
    (el: SVGSVGElement | null) => {
      svg.current = el;
      spot.measure(el);
    },
    [spot.measure], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // When a question opens, bring the region and the question under the chart into view.
  const q = flow.question;
  useLayoutEffect(() => {
    if (!q || !spot.size || !svg.current || !dock.current) return;
    const top = svg.current.getBoundingClientRect().top + q.spotlight.y * spot.size.h - 6;
    revealBand(top, dock.current.getBoundingClientRect().bottom, reduced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id, spot.size !== null]);

  return (
    <Shell
      flow={flow}
      headlineEntrance="rise"
      reading="after-first-answer"
      underMarks={<SpotSvg shape="cutout" rect={spot.rect} size={spot.size} measure={measure} />}
      belowChart={
        q ? (
          <div ref={dock} role="group" aria-labelledby={`prompt-${q.id}`} className="mt-block flex flex-col gap-4">
            {flow.answeredCount > 0 ? (
              <ul aria-label="Answered" className="flex flex-col gap-2">
                {flow.questions
                  .filter((x) => x.id in flow.answers)
                  .map((x) => {
                    const a = flow.answers[x.id];
                    const off = a !== "skipped" && a.choiceId !== x.bestGuessChoiceId;
                    return (
                      <li key={x.id} className="proto-fade-in flex">
                        {a === "skipped" ? (
                          <StatusChip kind="unconfirmed">Skipped, so unconfirmed: {chipWords(bestGuess(x).label)}</StatusChip>
                        ) : off ? (
                          <StatusChip kind="unconfirmed">Unconfirmed: needs a re-read</StatusChip>
                        ) : (
                          <StatusChip kind="confirmed">Confirmed: {chipWords(bestGuess(x).label)}</StatusChip>
                        )}
                      </li>
                    );
                  })}
              </ul>
            ) : null}
            <div className="flex flex-col gap-1">
              <QuestionLabel flow={flow} />
              <p id={`prompt-${q.id}`} className="text-heading text-ink">
                {q.prompt}
              </p>
            </div>
            <Choices question={q} onPick={flow.pick} onSkip={flow.skip} layout="row" markBestGuess="none" />
            <p className="text-caption text-ink-muted">
              Best guess: {chipWords(bestGuess(q).label)}. Skip goes ahead with it, unconfirmed.
            </p>
          </div>
        ) : null
      }
    />
  );
}
