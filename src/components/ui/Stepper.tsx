// Stepper: where the person is in the questions, one segment per question (2026-11-22,
// /proto/questions, docs/decisions/reading.md). Each segment is a 4px line and its label under
// it, three-or-so equal columns 8px apart, filling the width it's given.
//
//   <Stepper
//     aria-label="Questions"
//     current={1}
//     steps={[
//       { label: "Question 1", answer: "The right axis, $2.00 to $3.50" },
//       { label: "Question 2" },
//     ]}
//   />
//
// - Done (before current): an on-secondary line, its label in ink at label-strong (525), and
//   from 640px its answer under it, or "Skipped", in ink-muted.
// - Current: an on-secondary line, its label in on-secondary at label-strong.
// - Upcoming: a line-gray line, its label in ink-muted at label (460).
// From 640px every step holds one line, 4px under its label, for its answer, whether or not
// there is one yet, so nothing moves when an answer lands; a long answer is cut with an
// ellipsis. Under 640px there's no answer line and no space for it. A screen reader hears the
// whole answer at every width ("Question 1, answered: …"), and the current step as the
// current step, from aria-current="step" on an ordered list.
//
// The lines borrow the status chip's full pill (rounded-chip): there's no stepper radius.
import { cx } from "./cx";

export type StepperStep = {
  // "Question 1".
  label: string;
  // A done step's answer, in full. Leave it out for steps that aren't done.
  answer?: string;
  // A done step the person skipped: "Skipped" stands in for the answer.
  skipped?: boolean;
};

export type StepperProps = {
  steps: StepperStep[];
  // The index of the open step. Steps before it are done; steps.length means all are done.
  current: number;
  // Names the list: "Questions".
  "aria-label": string;
};

const line = "h-1 rounded-chip transition-colors duration-150 ease-out motion-reduce:transition-none";
const label = "transition-colors duration-150 ease-out motion-reduce:transition-none";

export function Stepper({ steps, current, "aria-label": name }: StepperProps) {
  return (
    <ol aria-label={name} className="grid w-full auto-cols-fr grid-flow-col items-start gap-2">
      {steps.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        const answer = state === "done" ? (step.skipped ? "Skipped" : (step.answer ?? null)) : null;
        return (
          <li key={i} aria-current={state === "current" ? "step" : undefined} className="flex min-w-0 flex-col gap-2">
            <span aria-hidden="true" className={cx(line, state === "upcoming" ? "bg-line" : "bg-on-secondary")} />
            <span className="flex min-w-0 flex-col gap-1">
              <span
                className={cx(
                  label,
                  state === "upcoming" ? "text-label text-ink-muted" : "text-label-strong",
                  state === "current" && "text-on-secondary",
                  state === "done" && "text-ink",
                )}
              >
                {step.label}
              </span>
              {/* The whole answer, for screen readers, at every width. */}
              {answer ? <span className="sr-only">{step.skipped ? `, ${answer}` : `, answered: ${answer}`}</span> : null}
              {/* On screen from 640px: one line, held whether or not there's an answer yet. */}
              <span aria-hidden="true" className="hidden text-label text-ink-muted sm:block sm:h-lh sm:truncate">
                {answer}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
