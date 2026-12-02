"use client";
// MarkPager: steps through a reading's marks one at a time (2026-12-02, the Walkthrough
// prototype): Back at the left, Next at the right, and between them one marker per mark, drawn as
// its list marker, in two rows, each centered: the numbered claims on top, the lettered limits
// under them. A reading with no limits has one row (the Walkthrough passes claims only). The
// current mark's marker is active, in its pair's pastel and edge, and carries aria-current="step";
// the rest are at rest. A limit that covers the whole chart keeps its striped marker while it isn't
// the current one.
//
//   <MarkPager
//     aria-label="Marks"
//     steps={[{ id: "1", kind: "claim" }, { id: "A", kind: "limit", wholeChart: true }]}
//     current={0}
//     onChange={setCurrent}
//   />
//
// - Back and Next are primary buttons, the pale blue fill of "Download reading as image" (Adi,
//   2026-12-02). Disabled (Back on the first mark, Next on the last) they have no fill, only the
//   muted label and arrow: the text variant's disabled look, at the same size and place, so
//   nothing shifts.
// - From 640px they have their words (size="action", 38px). Under 640px they're arrows only, 38px
//   squares (size="icon-compact", with the 44px touch circle), named "Back" and "Next", pulled 4px
//   into the gutter, so their fill is 12px from the screen's edge and the markers get the width.
// - The markers' size (markerSize, a workbench option, 2026-12-02): "mark", 26px, the list
//   marker's own size (the default); "pill", 28px; "control", 32px; "action", 38px, the height of
//   Back and Next. A larger marker is the list marker scaled up, numeral, edge and all, so its
//   numeral stays centered. They're 8px apart from 640px, 4px under it; on a touch screen from
//   640px each is a button at least 38 × 44px with no gap between them.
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

export type MarkerSize = "mark" | "pill" | "control" | "action";

export type MarkPagerProps = {
  // In the reading's order: the claims, then the limits.
  steps: MarkPagerStep[];
  current: number;
  onChange: (index: number) => void;
  // Names the navigation: "Marks".
  "aria-label": string;
  // The markers' size (above). Default "mark", 26px.
  markerSize?: MarkerSize;
};

const name = (s: MarkPagerStep) => `${s.kind === "claim" ? "Claim" : "Limit"} ${s.id}${s.wholeChart ? ", the whole chart" : ""}`;

// A row of markers: 8px apart from 640px, 4px under it, and none on a touch screen from 640px.
const row = "flex flex-wrap justify-center max-sm:gap-1 sm:gap-2 sm:pointer-coarse:gap-0";
const markerBase = "grid cursor-pointer place-items-center tap-highlight-none";
// Each size's button (the marker's box, at least 36px tall on a phone and 38 × 44px on a touch
// screen from 640px) and the scale that takes the 26px list marker to it.
const sizes: Record<MarkerSize, { box: string; scale: string }> = {
  mark: { box: "size-mark max-sm:h-pill-height sm:pointer-coarse:h-hit sm:pointer-coarse:w-control-action", scale: "" },
  pill: { box: "size-pill-control max-sm:h-pill-height sm:pointer-coarse:h-hit sm:pointer-coarse:w-control-action", scale: "scale-108" },
  control: { box: "size-control max-sm:h-pill-height sm:pointer-coarse:h-hit sm:pointer-coarse:w-control-action", scale: "scale-123" },
  action: { box: "size-control-action sm:pointer-coarse:h-hit sm:pointer-coarse:w-hit", scale: "scale-146" },
};

export function MarkPager({ steps, current, onChange, "aria-label": label, markerSize = "mark" }: MarkPagerProps) {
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

  // Primary, or, disabled, the text variant: no fill, the muted label and arrow, the same size.
  const look = (disabled: boolean) => (disabled ? ({ variant: "text" } as const) : ({ variant: "primary" } as const));
  const back = { ...look(current <= 0), "aria-keyshortcuts": "ArrowLeft", disabled: current <= 0, onClick: () => onChange(current - 1) } as const;
  const next = { ...look(current >= last), "aria-keyshortcuts": "ArrowRight", disabled: current >= last, onClick: () => onChange(current + 1) } as const;

  const size = sizes[markerSize];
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
          className={cx(markerBase, size.box, "focus-visible:outline-offset-(--focus-ring-offset-mark)", s.kind === "claim" ? "rounded-mark" : "rounded-mark-limit")}
        >
          <span className={cx("grid", size.scale)}>
            <Mark kind={s.kind} placement="list" label={s.id} pastel={pastelFor(s.id)} active={isCurrent} wholeChart={s.wholeChart && !isCurrent} />
          </span>
        </button>
      </li>
    );
  };
  const claims = steps.filter((s) => s.kind === "claim");
  const limits = steps.filter((s) => s.kind === "limit");

  return (
    <nav ref={nav} aria-label={label} onFocus={onFocus} onBlur={onBlur} className="flex items-center justify-between max-sm:gap-1 sm:gap-2">
      <div className="shrink-0">
        {/* Pulled 4px into the gutter: the fill is 12px from the screen's edge. */}
        <div className="-ms-1 sm:hidden">
          <Button size="icon-compact" aria-label="Back" {...back}>
            <ArrowLeftIcon />
          </Button>
        </div>
        <div className="max-sm:hidden">
          <Button size="action" {...back}>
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
        <div className="-me-1 sm:hidden">
          <Button size="icon-compact" aria-label="Next" {...next}>
            <ArrowRightIcon />
          </Button>
        </div>
        <div className="max-sm:hidden">
          <Button size="action" {...next}>
            Next
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
    </nav>
  );
}
