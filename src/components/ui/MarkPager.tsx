"use client";
// MarkPager: steps through a reading's marks one at a time (2026-12-02, the Walkthrough
// prototype): Back, one marker per mark in the reading's order (claims numbered, limits lettered,
// each drawn as its list marker), and Next. The current mark's marker is active, in its pair's
// pastel and edge, and carries aria-current="step"; the rest are at rest. A limit that covers the
// whole chart keeps its striped marker while it isn't the current one.
//
//   <MarkPager
//     aria-label="Marks"
//     steps={[{ id: "1", kind: "claim" }, { id: "A", kind: "limit", wholeChart: true }]}
//     current={0}
//     onChange={setCurrent}
//   />
//
// - From 640px one row: Back at the start, Next at the end, and the markers centered between them,
//   wrapping onto more rows when they don't fit.
//   Under 640px the markers come first, centered, with Back and Next on a row under them.
// - The markers are 26px (size-mark), 8px apart; on a touch screen each is a 44px button (size-hit)
//   with no gap, so every tap lands on one marker.
// - Back is disabled on the first mark and Next on the last. When the step that got there (a press
//   or an arrow key) disables the button focus was on, focus moves to the current marker, so it's
//   never lost.
// - The arrow keys are the page's (Walkthrough.tsx); Back and Next say so (aria-keyshortcuts).
import { type FocusEvent, useEffect, useRef } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { type MarkKind, Mark } from "./Mark";
import { pastelFor } from "./pastel";

export type MarkPagerStep = {
  // "1"–"9" for claims, "A"… for limits: the same id as its chart mark and list marker.
  id: string;
  kind: MarkKind;
  // A limit with no chart mark: it covers the whole chart.
  wholeChart?: boolean;
};

export type MarkPagerProps = {
  steps: MarkPagerStep[];
  current: number;
  onChange: (index: number) => void;
  // Names the navigation: "Marks".
  "aria-label": string;
};

const name = (s: MarkPagerStep) => `${s.kind === "claim" ? "Claim" : "Limit"} ${s.id}${s.wholeChart ? ", the whole chart" : ""}`;

export function MarkPager({ steps, current, onChange, "aria-label": label }: MarkPagerProps) {
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const nav = useRef<HTMLElement>(null);
  const last = steps.length - 1;

  // Whether focus is in the pager (Back, Next or a marker), so that if a step disables the button
  // it was on, by a press or an arrow key, focus moves to the marker. A blur from the button being
  // disabled doesn't count as leaving.
  const focusInside = useRef(false);
  const onFocus = () => {
    focusInside.current = true;
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    focusInside.current = !!nav.current?.contains(e.relatedTarget as Node | null) || (e.target as HTMLButtonElement).disabled;
  };
  useEffect(() => {
    if (!focusInside.current) return;
    const el = document.activeElement as HTMLButtonElement | null;
    if (!el || el === document.body || el.disabled) markers.current[current]?.focus();
  }, [current]);

  const step = (to: number) => () => onChange(to);

  return (
    <nav ref={nav} aria-label={label} onFocus={onFocus} onBlur={onBlur} className="flex flex-wrap items-center justify-between gap-y-4 sm:flex-nowrap sm:gap-x-2">
      <div className="order-2 sm:order-1">
        <Button variant="text" size="action" aria-keyshortcuts="ArrowLeft" disabled={current <= 0} onClick={step(current - 1)}>
          <ArrowLeftIcon />
          Back
        </Button>
      </div>
      <ol className="order-1 flex basis-full flex-wrap justify-center gap-2 pointer-coarse:gap-0 sm:order-2 sm:min-w-0 sm:flex-1 sm:basis-auto">
        {steps.map((s, i) => {
          const isCurrent = i === current;
          return (
            <li key={s.id} className="flex">
              <button
                ref={(el) => {
                  markers.current[i] = el;
                }}
                type="button"
                aria-label={name(s)}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onChange(i)}
                className={cx(
                  "grid cursor-pointer place-items-center tap-highlight-none pointer-coarse:size-hit",
                  "focus-visible:outline-offset-(--focus-ring-offset-mark)",
                  s.kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
                )}
              >
                <Mark
                  kind={s.kind}
                  placement="list"
                  label={s.id}
                  pastel={pastelFor(s.id)}
                  active={isCurrent}
                  wholeChart={s.wholeChart && !isCurrent}
                />
              </button>
            </li>
          );
        })}
      </ol>
      <div className="order-3">
        <Button variant="text" size="action" aria-keyshortcuts="ArrowRight" disabled={current >= last} onClick={step(current + 1)}>
          Next
          <ArrowRightIcon />
        </Button>
      </div>
    </nav>
  );
}
