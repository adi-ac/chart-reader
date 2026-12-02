"use client";
// MarkPager: steps through a reading's marks one at a time (2026-12-02, the Walkthrough
// prototype): Back at the left, Next at the right, and between them one marker per mark, drawn as
// its list marker, in two rows, each centered: the numbered claims on top, the lettered limits
// under them (Adi, 2026-12-02). A reading with no limits has one row. The current mark's marker is
// active, in its pair's pastel and edge, and carries aria-current="step"; the rest are at rest. A
// limit that covers the whole chart keeps its striped marker while it isn't the current one.
//
//   <MarkPager
//     aria-label="Marks"
//     steps={[{ id: "1", kind: "claim" }, { id: "A", kind: "limit", wholeChart: true }]}
//     current={0}
//     onChange={setCurrent}
//   />
//
// - From 640px Back and Next have their words, and the markers are 26px (size-mark), 8px apart;
//   on a touch screen each marker is a 38 × 44px button with no gap, so every tap lands on one.
// - Under 640px Back and Next are arrows only (48px, Button size="icon", named "Back" and "Next"),
//   to leave the row's width to the markers: 26px marks in 36px-tall buttons, 4px apart. A row
//   that doesn't fit (more than seven claims at 320px) wraps, centered. The arrows are pulled out
//   to the column's edges, as Back is on the questions page.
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
  // In the reading's order: the claims, then the limits.
  steps: MarkPagerStep[];
  current: number;
  onChange: (index: number) => void;
  // Names the navigation: "Marks".
  "aria-label": string;
  // Back and Next: "text" (default), or "primary", the pale blue fill of "Download reading as
  // image" (a workbench option, 2026-12-02, /proto/paste).
  buttons?: PagerButtons;
};

export type PagerButtons = "text" | "primary";

const name = (s: MarkPagerStep) => `${s.kind === "claim" ? "Claim" : "Limit"} ${s.id}${s.wholeChart ? ", the whole chart" : ""}`;

// A row of markers: 4px apart under 640px (each button 36px tall round its 26px mark), 8px from
// 640px, and none on a touch screen there (38 × 44px buttons).
const row = "flex flex-wrap justify-center max-sm:gap-1 sm:gap-2 sm:pointer-coarse:gap-0";
const marker =
  "grid cursor-pointer place-items-center tap-highlight-none max-sm:h-pill-height sm:pointer-coarse:h-hit sm:pointer-coarse:w-control-action";

export function MarkPager({ steps, current, onChange, "aria-label": label, buttons = "text" }: MarkPagerProps) {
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

  const variant = buttons === "text" ? ({ variant: "text" } as const) : ({} as const);
  const back = { "aria-keyshortcuts": "ArrowLeft", disabled: current <= 0, onClick: () => onChange(current - 1) } as const;
  const next = { "aria-keyshortcuts": "ArrowRight", disabled: current >= last, onClick: () => onChange(current + 1) } as const;

  const markerFor = (s: MarkPagerStep) => {
    const i = steps.indexOf(s);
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
          className={cx(marker, "focus-visible:outline-offset-(--focus-ring-offset-mark)", s.kind === "claim" ? "rounded-mark" : "rounded-mark-limit")}
        >
          <Mark kind={s.kind} placement="list" label={s.id} pastel={pastelFor(s.id)} active={isCurrent} wholeChart={s.wholeChart && !isCurrent} />
        </button>
      </li>
    );
  };
  const claims = steps.filter((s) => s.kind === "claim");
  const limits = steps.filter((s) => s.kind === "limit");

  return (
    <nav ref={nav} aria-label={label} onFocus={onFocus} onBlur={onBlur} className="flex items-center justify-between gap-2">
      <div className="shrink-0">
        {/* Pulled out so the arrow's tip is at the column's edge, as Back is on the questions page
            (a 14px arrow is 17px into the 48px button; the phone gutter is 16px): the markers get
            the width. A primary button isn't: its fill would meet the screen's edge. */}
        <div className={cx("sm:hidden", buttons === "text" && "-ms-4")}>
          <Button {...variant} size="icon" aria-label="Back" {...back}>
            <ArrowLeftIcon />
          </Button>
        </div>
        <div className="max-sm:hidden">
          <Button {...variant} size="action" {...back}>
            <ArrowLeftIcon />
            Back
          </Button>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center sm:gap-2 sm:pointer-coarse:gap-0">
        <ol aria-label="Claims" className={row}>
          {claims.map(markerFor)}
        </ol>
        {limits.length > 0 ? (
          <ul aria-label="Limits" className={row}>
            {limits.map(markerFor)}
          </ul>
        ) : null}
      </div>
      <div className="shrink-0">
        <div className={cx("sm:hidden", buttons === "text" && "-me-4")}>
          <Button {...variant} size="icon" aria-label="Next" {...next}>
            <ArrowRightIcon />
          </Button>
        </div>
        <div className="max-sm:hidden">
          <Button {...variant} size="action" {...next}>
            Next
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
    </nav>
  );
}
