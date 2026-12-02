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
// - The markers are 28px (pill-control; Adi, 2026-12-02): the 26px list marker scaled (scale-108),
//   numeral, edge and all, so its numeral stays centered. On a phone each is a 28 × 36px button,
//   and on a touch screen from 640px 28 × 44px.
// - gap (a workbench option): the space between markers. "current", 4px under 640px and 8px from
//   it (the default); "8", "12" or "16", at every width.
// - overflow (a workbench option), when the claims don't fit one row: "wrap" (the default), onto
//   more rows, centered; "scroll", one row that scrolls sideways, keeping the current marker in
//   view, with a soft fade at each edge that hides markers; "window", one row of the markers nearest
//   the current one, with a "…" marker at each end that hides some, which steps to the nearest
//   hidden one. Only the claims' row overflows these ways; a limits' row wraps.
// - Back is disabled on the first mark and Next on the last. When the step that got there (a press
//   or an arrow key) disables the button focus was on, focus moves to the current marker, so it's
//   never lost.
// - The arrow keys are the page's (Walkthrough.tsx); Back and Next say so (aria-keyshortcuts).
import { type FocusEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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

export type PagerGap = "current" | "8" | "12" | "16";
export type PagerOverflow = "wrap" | "scroll" | "window";

export type MarkPagerProps = {
  // In the reading's order: the claims, then the limits.
  steps: MarkPagerStep[];
  current: number;
  onChange: (index: number) => void;
  // Names the navigation: "Marks".
  "aria-label": string;
  gap?: PagerGap;
  overflow?: PagerOverflow;
};

const name = (s: MarkPagerStep) => `${s.kind === "claim" ? "Claim" : "Limit"} ${s.id}${s.wholeChart ? ", the whole chart" : ""}`;

const gaps: Record<PagerGap, string> = {
  current: "max-sm:gap-1 sm:gap-2",
  "8": "gap-2",
  "12": "gap-3",
  "16": "gap-4",
};
// The marker's box: 28px, 36px tall on a phone and 44px on a touch screen from 640px.
const markerBox =
  "grid shrink-0 cursor-pointer place-items-center tap-highlight-none size-pill-control max-sm:h-pill-height sm:pointer-coarse:h-hit";

// The 26px list marker at 28px.
function Marker({ kind, label, active, wholeChart }: { kind: MarkKind; label: string; active: boolean; wholeChart?: boolean }) {
  return (
    <span className="grid scale-108">
      <Mark kind={kind} placement="list" label={label} pastel={pastelFor(label)} active={active} wholeChart={wholeChart && !active} />
    </span>
  );
}

// Which claims a "window" row shows: as many as fit in `slots`, around the current one, with a "…"
// at each end that hides some (each "…" takes a slot).
export function windowOf(count: number, current: number, slots: number): { start: number; end: number } {
  if (count <= slots) return { start: 0, end: count };
  const fit = (k: number) => {
    const start = Math.max(0, Math.min(count - k, current - Math.floor((k - 1) / 2)));
    return { start, end: start + k };
  };
  let w = fit(Math.max(1, slots - 2));
  if (w.start === 0) w = fit(Math.max(1, slots - 1));
  else if (w.end === count) w = fit(Math.max(1, slots - 1));
  return w;
}

export function MarkPager({ steps, current, onChange, "aria-label": label, gap = "current", overflow = "wrap" }: MarkPagerProps) {
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const nav = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLOListElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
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

  // How many markers fit the row ("window"), measured: the room's width and the row's gap.
  const [slots, setSlots] = useState<number | null>(null);
  const measure = useCallback(() => {
    const room = roomRef.current;
    const row = rowRef.current;
    const box = row?.querySelector("button");
    if (!room || !row || !box) return;
    const g = parseFloat(getComputedStyle(row).columnGap) || 0;
    setSlots(Math.max(3, Math.floor((room.clientWidth + g) / (box.getBoundingClientRect().width + g))));
  }, []);
  useLayoutEffect(() => {
    if (overflow !== "window" || !roomRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(roomRef.current);
    return () => observer.disconnect();
  }, [overflow, measure]);

  // "scroll": keep the current marker and one neighbour each side in view, and fade an edge that
  // hides markers.
  const [fade, setFade] = useState<"none" | "start" | "end" | "both">("none");
  const updateFade = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const start = row.scrollLeft > 1;
    const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setFade(start && end ? "both" : start ? "start" : end ? "end" : "none");
  }, []);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (overflow !== "scroll" || !row) return;
    const el = markers.current[current];
    if (el) {
      const li = el.parentElement as HTMLElement;
      const room = li.offsetWidth * 1.5;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (li.offsetLeft - room < row.scrollLeft) row.scrollTo({ left: li.offsetLeft - room, behavior: reduced ? "auto" : "smooth" });
      else if (li.offsetLeft + li.offsetWidth + room > row.scrollLeft + row.clientWidth)
        row.scrollTo({ left: li.offsetLeft + li.offsetWidth + room - row.clientWidth, behavior: reduced ? "auto" : "smooth" });
    }
    updateFade();
    const observer = new ResizeObserver(updateFade);
    observer.observe(row);
    return () => observer.disconnect();
  }, [overflow, current, updateFade]);

  // Primary, or, disabled, the text variant: no fill, the muted label and arrow, the same size.
  const look = (disabled: boolean) => (disabled ? ({ variant: "text" } as const) : ({ variant: "primary" } as const));
  const back = { ...look(current <= 0), "aria-keyshortcuts": "ArrowLeft", disabled: current <= 0, onClick: () => onChange(current - 1) } as const;
  const next = { ...look(current >= last), "aria-keyshortcuts": "ArrowRight", disabled: current >= last, onClick: () => onChange(current + 1) } as const;

  const markerFor = (s: MarkPagerStep) => {
    const i = steps.indexOf(s);
    const isCurrent = i === current;
    return (
      <li key={s.id} className="flex shrink-0">
        <button
          ref={(el) => {
            markers.current[i] = el;
          }}
          type="button"
          aria-label={name(s)}
          aria-current={isCurrent ? "step" : undefined}
          onClick={() => onChange(i)}
          className={cx(markerBox, "focus-visible:outline-offset-(--focus-ring-offset-mark)", s.kind === "claim" ? "rounded-mark" : "rounded-mark-limit")}
        >
          <Marker kind={s.kind} label={s.id} active={isCurrent} wholeChart={s.wholeChart} />
        </button>
      </li>
    );
  };
  // A "…" at an end of a "window" row: it steps to the nearest claim it hides.
  const more = (key: string, to: number, words: string): ReactNode => (
    <li key={key} className="flex shrink-0">
      <button type="button" aria-label={words} onClick={() => onChange(to)} className={cx(markerBox, "rounded-mark focus-visible:outline-offset-(--focus-ring-offset-mark)")}>
        <Marker kind="claim" label="…" active={false} />
      </button>
    </li>
  );

  const claims = steps.filter((s) => s.kind === "claim");
  const limits = steps.filter((s) => s.kind === "limit");
  const shown = overflow === "window" && slots !== null && current < claims.length ? windowOf(claims.length, current, slots) : { start: 0, end: claims.length };
  const row = cx("flex justify-center", gaps[gap]);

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
      <div ref={roomRef} className="flex min-w-0 flex-1 flex-col items-center sm:gap-2 sm:pointer-coarse:gap-0">
        <ol
          ref={rowRef}
          aria-label="Claims"
          onScroll={overflow === "scroll" ? updateFade : undefined}
          data-fade={overflow === "scroll" ? fade : undefined}
          className={cx(
            row,
            overflow === "wrap" && "flex-wrap",
            overflow === "scroll" && "pager-scroll relative -my-1 max-w-full justify-center-safe overflow-x-auto p-1",
            overflow === "window" && "max-w-full",
          )}
        >
          {shown.start > 0 ? more("before", shown.start - 1, `Earlier claims, 1 to ${claims[shown.start - 1].id}`) : null}
          {claims.slice(shown.start, shown.end).map(markerFor)}
          {shown.end < claims.length ? more("after", shown.end, `Later claims, ${claims[shown.end].id} to ${claims[claims.length - 1].id}`) : null}
        </ol>
        {limits.length > 0 ? (
          <ul aria-label="Limits" className={cx(row, "flex-wrap")}>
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
