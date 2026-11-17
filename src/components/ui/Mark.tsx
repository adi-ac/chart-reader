"use client";
// Mark: the numbered circle (a claim) or lettered rounded square (a limit) that ties a
// note to a spot on the chart. White at rest; when active, the pair (the chart mark and
// its list marker) takes one pastel and a #181818 edge together (docs/decisions/color.md).
//
// <Mark> is the visual. <MarkPairs> holds which pair is active, so a chart mark and its
// list marker light up together; ChartMark and NoteItem read it.
import { type HTMLAttributes, type ReactNode, createContext, useContext, useMemo, useState } from "react";
import { cx } from "./cx";

export type MarkKind = "claim" | "limit";
export type MarkPlacement = "chart" | "list";
export type Pastel = 1 | 2 | 3 | 4;

export type MarkProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "style" | "children"> & {
  kind: MarkKind;
  placement: MarkPlacement;
  // The numeral (claims) or letter (limits).
  label: string;
  // Which of the four pastels this pair takes when active.
  pastel: Pastel;
  active?: boolean;
};

const shape: Record<MarkKind, string> = { claim: "rounded-mark", limit: "rounded-mark-limit" };

// Chart marks keep one value in both modes (the chart image doesn't change); list markers
// follow the nav into dark mode.
const rest: Record<MarkPlacement, string> = {
  chart: "bg-mark text-mark-ink ring-1 ring-mark-edge",
  list: "bg-mark-list text-mark-list-ink ring-1 ring-mark-list-edge",
};

const pastels: Record<Pastel, string> = {
  1: "bg-mark-pair-1",
  2: "bg-mark-pair-2",
  3: "bg-mark-pair-3",
  4: "bg-mark-pair-4",
};

export function Mark({ kind, placement, label, pastel, active = false, ...props }: MarkProps) {
  return (
    <span
      className={cx(
        "inline-grid size-mark shrink-0 place-items-center text-numeral nums-tabular",
        // design-lint-allow: a list of properties to transition, not a design value
        "transition-[background-color,color,box-shadow,scale] duration-150 ease-out motion-reduce:transition-none",
        shape[kind],
        active ? cx(pastels[pastel], "text-mark-ink ring-1 ring-mark-edge-active") : rest[placement],
        active && placement === "chart" && "scale-115",
      )}
      {...props}
    >
      {label}
    </span>
  );
}

// Nine marks share four pastels: claims take them in order, limits start from the third,
// so claim 1 and limit A never match. Only the active pair is colored, so a shared pastel
// never shows on two pairs at once.
export function pastelFor(id: string): Pastel {
  const n = /^\d+$/.test(id) ? Number(id) - 1 : id.toUpperCase().charCodeAt(0) - 65 + 2;
  return ((n % 4) + 1) as Pastel;
}

type PairState = {
  active: string | null;
  pinned: string | null;
  setHover: (id: string | null) => void;
  togglePin: (id: string) => void;
};

const PairContext = createContext<PairState | null>(null);

// Wrap a chart and its note lists. Hover or focus activates a pair; a click or tap pins it
// until clicked again.
export function MarkPairs({ children }: { children: ReactNode }) {
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const value = useMemo(
    () => ({
      active: hover ?? pinned,
      pinned,
      setHover,
      togglePin: (id: string) => setPinned((p) => (p === id ? null : id)),
    }),
    [hover, pinned],
  );
  return <PairContext.Provider value={value}>{children}</PairContext.Provider>;
}

// One mark's place in its pair: whether it's active, whether any pair is, and the handlers
// a mark's button (or a note) spreads to connect it.
export function useMarkPair(id: string) {
  const ctx = useContext(PairContext);
  return {
    active: ctx?.active === id,
    connecting: ctx?.active != null,
    pinned: ctx?.pinned === id,
    hoverProps: {
      onMouseEnter: () => ctx?.setHover(id),
      onMouseLeave: () => ctx?.setHover(null),
    },
    focusProps: {
      onFocus: () => ctx?.setHover(id),
      onBlur: () => ctx?.setHover(null),
    },
    togglePin: () => ctx?.togglePin(id),
  };
}
