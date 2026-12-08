"use client";
// Mark: the numbered circle (a claim) or lettered rounded square (a limit) that ties a
// note to a spot on the chart. White at rest (on a dark chart, the dark fill: dark-chart);
// when active, the pair (the chart mark and its list marker) takes one pastel and a 1.33px edge
// together, the same whether the pair is hovered, focused or pinned (2026-11-20,
// docs/decisions/reading.md). Both modes take Adi's "Tinted edge" (docs/decisions/color.md): an edge
// in the pair's own hue. In light mode (2026-11-30) the pastel is light and flat, with a #181818
// numeral and the edge at L 0.45; in dark mode (2026-11-26) it's dark, in the same hue, with a
// light numeral and the edge at L 0.82.
//
// In dark mode the active pastel is a soft top-to-bottom gradient, 0.02 lighter at the top and
// 0.02 darker at the bottom (2026-11-20): a layer behind the numeral, clipped to the mark's shape,
// that fades in with the pastel over 150ms. In light mode the same layer is flat (both stops are
// the pastel). The dark gradient is the one deliberate exception to "nothing is elevated"
// (DESIGN.md): only an active mark is shaded, so the pair you're on stands forward.
//
// A limit with no chart mark (it covers the whole chart) has a list marker that is never
// active: white with faint 45° stripes at all times (wholeChart), so it reads as "not on the
// chart" before anyone hovers (2026-11-19, docs/decisions/reading.md).
//
// <Mark> is the visual. <MarkPairs> holds which pair is active, so a chart mark and its
// list marker light up together; ChartMark and NoteItem read it.
import { type HTMLAttributes, type PointerEvent, type ReactNode, createContext, useContext, useId, useMemo, useReducer } from "react";
import { type Pastel } from "./pastel";
import { cx } from "./cx";
import { type PairEvent, activePair, highlightedNote, initialPairState, pairReducer } from "./pairState";

export type MarkKind = "claim" | "limit";
export type MarkPlacement = "chart" | "list";

export type MarkProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "style" | "children"> & {
  kind: MarkKind;
  placement: MarkPlacement;
  // The numeral (claims) or letter (limits).
  label: string;
  // Which of the four pastels this pair takes when active.
  pastel: Pastel;
  active?: boolean;
  // A limit's list marker when the limit has no chart mark: striped, and never active or
  // pinned. NoteItem sets it; only a list limit can take it.
  wholeChart?: boolean;
};

const shape: Record<MarkKind, string> = { claim: "rounded-mark", limit: "rounded-mark-limit" };
// The same corner radius for the SVG edge, which takes it as CSS `rx`.
const radius: Record<MarkKind, string> = { claim: "var(--radius-mark)", limit: "var(--radius-mark-limit)" };

// Chart marks at rest take the chart image's tone, not the theme: white on a light chart in
// either mode, and on a dark chart (a chart's dark version) the dark fill, through the
// dark-chart utility ChartFigure sets, which points these tokens at the list markers'. List
// markers follow the theme. The fill, the edge and the numeral's color are set apart, because they're
// drawn on separate layers (below).
const restFill: Record<MarkPlacement, string> = { chart: "bg-mark", list: "bg-mark-list" };
const restEdge: Record<MarkPlacement, string> = { chart: "stroke-mark-edge", list: "stroke-mark-list-edge" };
const restInk: Record<MarkPlacement, string> = {
  chart: "text-mark-ink",
  list: "text-mark-list-ink",
};

const pastels: Record<Pastel, string> = {
  1: "bg-mark-pair-1",
  2: "bg-mark-pair-2",
  3: "bg-mark-pair-3",
  4: "bg-mark-pair-4",
};

// Each pair's active edge (mark-pair-N-edge): the pair's own hue, at L 0.45 in light mode
// (2026-11-30) and L 0.82 in dark mode (2026-11-26), so it outlines the pastel (docs/decisions/color.md).
const activeEdges: Record<Pastel, string> = {
  1: "stroke-mark-pair-1-edge",
  2: "stroke-mark-pair-2-edge",
  3: "stroke-mark-pair-3-edge",
  4: "stroke-mark-pair-4-edge",
};

// Each pastel's gradient, on the layer that fades in over it while active.
const gradients: Record<Pastel, string> = {
  1: "before:from-mark-pair-1-top before:to-mark-pair-1-bottom",
  2: "before:from-mark-pair-2-top before:to-mark-pair-2-bottom",
  3: "before:from-mark-pair-3-top before:to-mark-pair-3-bottom",
  4: "before:from-mark-pair-4-top before:to-mark-pair-4-bottom",
};

// Behind the numeral (-z-10 inside the mark's isolate), the disc carries everything that
// changes shape or fill, in three layers (2026-11-20, docs/decisions/reading.md):
// - the disc itself: only the active chart mark's 1.15× scale. No clipping, no edge.
// - the edge: an SVG rect the disc's size and shape, stroked at twice the edge's width and
//   centred on the disc's outline, so its outer half is the edge: 1px at rest, 1.33px active. An SVG stroke stays a true
//   circle at any width; WebKit drew a 1.33px box-shadow ring squared off, thinner at the
//   sides than at the diagonals.
// - the fill, over the edge's inner half: the white or pastel, the stripes, and the gradient
//   on its ::before, clipped to the shape by overflow-hidden and faded in with the pastel.
// The numeral sits on the mark itself and is never transformed, so it doesn't move or
// re-rasterize while the disc grows.
// design-lint-allow: a property to transition, not a design value
const disc = "absolute inset-0 -z-10 transition-[scale] duration-150 ease-out motion-reduce:transition-none";
const edge = "pointer-events-none absolute inset-0 size-full overflow-visible";
const edgeShape =
  // design-lint-allow: a list of properties to transition, not a design value
  "fill-none transition-[stroke,stroke-width] duration-150 ease-out motion-reduce:transition-none";
const fill =
  "absolute inset-0 overflow-hidden transition-colors duration-150 ease-out motion-reduce:transition-none before:absolute before:inset-0 before:bg-linear-to-b before:opacity-0 before:transition-opacity before:duration-150 before:ease-out motion-reduce:before:transition-none";

export function Mark({ kind, placement, label, pastel, active = false, wholeChart = false, ...props }: MarkProps) {
  if (wholeChart && (kind !== "limit" || placement !== "list")) throw new Error("Only a limit's list marker can be wholeChart");
  if (wholeChart) active = false;
  return (
    <span
      className={cx(
        // The numeral: its size and place never change; only its color fades.
        "relative isolate inline-grid size-mark shrink-0 place-items-center text-numeral nums-tabular",
        "transition-colors duration-150 ease-out motion-reduce:transition-none",
        active ? "text-mark-ink-active" : restInk[placement],
      )}
      {...props}
    >
      <span aria-hidden="true" className={cx(disc, active && placement === "chart" && "scale-115")}>
        <svg className={edge}>
          <rect
            width="100%"
            height="100%"
            style={{ rx: radius[kind] }}
            className={cx(
              edgeShape,
              active ? activeEdges[pastel] : restEdge[placement],
              active ? "stroke-(length:--mark-edge-active-stroke)" : "stroke-2",
            )}
          />
        </svg>
        <span
          className={cx(
            fill,
            shape[kind],
            gradients[pastel],
            active ? cx(pastels[pastel], "before:opacity-100") : restFill[placement],
            wholeChart && "mark-stripes",
          )}
        />
      </span>
      {/* A "1" is nudged right by --mark-one-nudge (globals.css): its ink sits left of its
          outline's centre. The nudge is a translate, so the mark's size and layout don't change. */}
      {label === "1" ? <span className="translate-x-(--mark-one-nudge)">{label}</span> : label}
    </span>
  );
}

type PairContextValue = {
  active: string | null;
  highlighted: string | null;
  pinned: string | null;
  send: (event: PairEvent) => void;
  // Prefixes the ids of the notes' text, so a chart mark can point at its note.
  idPrefix: string;
};

const PairContext = createContext<PairContextValue | null>(null);

export type MarkPairsProps = {
  children: ReactNode;
  // Controlled (the Walkthrough, 2026-12-02): the one pair that's active, whatever is hovered or
  // focused. Hover and focus light nothing else, and a click or tap on a mark selects it
  // (onSelect) instead of pinning it. Left out, MarkPairs runs its own rules (./pairState).
  active?: string | null;
  onSelect?: (id: string) => void;
};

// Wrap a chart and its note lists. Hover (mouse or pen) or focus lights a pair; a click or
// tap on a mark, a list marker or (on touch) a note's text pins it, until clicked or tapped
// again, which also clears it. The rules are in ./pairState.
export function MarkPairs({ children, active, onSelect }: MarkPairsProps) {
  const [state, dispatch] = useReducer(pairReducer, initialPairState);
  const idPrefix = useId();
  const controlled = active !== undefined;
  const value = useMemo(() => {
    if (!controlled)
      return { active: activePair(state), highlighted: highlightedNote(state), pinned: state.pinned, send: dispatch, idPrefix };
    const send = (event: PairEvent) => {
      if (event.type === "toggle") onSelect?.(event.id);
    };
    return { active: active ?? null, highlighted: active ?? null, pinned: active ?? null, send, idPrefix };
  }, [controlled, active, onSelect, state, idPrefix]);
  return <PairContext.Provider value={value}>{children}</PairContext.Provider>;
}

// The pair that's active now (hovered, focused or pinned; the Walkthrough's current one), or
// null: what the reading's ChartBand shows (2026-12-03).
export function useActivePair(): string | null {
  return useContext(PairContext)?.active ?? null;
}

// One mark's place in its pair: whether it's active or pinned, the id of its note's text
// (NoteText sets it; ChartMark points aria-describedby at it), and the handlers a mark's
// button (or a note) spreads to connect it. The other marks don't change while a pair is
// active: its pastel and dark edge are what set it apart (decisions/reading.md).
export function useMarkPair(id: string) {
  const ctx = useContext(PairContext);
  return {
    active: ctx?.active === id,
    // Whether a note's row shows its highlight band (highlightedNote): hover wins here, so a
    // hovered note shows its band even while another pair is pinned.
    highlighted: ctx?.highlighted === id,
    pinned: ctx?.pinned === id,
    textId: ctx ? `${ctx.idPrefix}note-${id}` : undefined,
    // Hover is a mouse or pen pointer over it. Touch has no hover: a touch pointer enters
    // and leaves with every tap, so taps go through focus and clicks instead.
    hoverProps: {
      onPointerEnter: (e: PointerEvent) => {
        if (e.pointerType !== "touch") ctx?.send({ type: "enter", id });
      },
      onPointerLeave: (e: PointerEvent) => {
        if (e.pointerType !== "touch") ctx?.send({ type: "leave", id });
      },
    },
    focusProps: {
      onFocus: () => ctx?.send({ type: "enter", id }),
      onBlur: () => ctx?.send({ type: "leave", id }),
    },
    togglePin: () => ctx?.send({ type: "toggle", id }),
  };
}
