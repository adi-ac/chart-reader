// Which mark pair is lit, as a pure reducer, so the rules can be tested without a browser.
// MarkPairs (Mark.tsx) runs it; ChartMark and NoteItem send it events.
//
// A pair is lit by hover or focus ("enter"), and pinned by a click or tap ("toggle"). The
// lit pair is the pinned one, or else the hovered one: while a pair is pinned, hovering or
// focusing another doesn't light it over the pin (Adi, 2026-12-08; until then hover won).
//
// Two rules make taps behave on touch, where the browser sends mouse-enter, focus and blur
// events around every tap:
// - "leave" (mouse leave, blur) clears the hover only if it belongs to the pair that's
//   leaving. Tapping a note while a mark has focus enters the note, then blurs the mark;
//   the blur mustn't clear the note it lost to.
// - Unpinning a pair also clears its hover. A tapped mark keeps focus (and, on touch, its
//   hover), so without this a second tap would unpin it but leave it lit.

export type PairState = { hover: string | null; pinned: string | null };

export type PairEvent =
  | { type: "enter"; id: string }
  | { type: "leave"; id: string }
  | { type: "toggle"; id: string };

export const initialPairState: PairState = { hover: null, pinned: null };

export function pairReducer(state: PairState, event: PairEvent): PairState {
  switch (event.type) {
    case "enter":
      return state.hover === event.id ? state : { ...state, hover: event.id };
    case "leave":
      return state.hover === event.id ? { ...state, hover: null } : state;
    case "toggle":
      return state.pinned === event.id
        ? { pinned: null, hover: state.hover === event.id ? null : state.hover }
        : { ...state, pinned: event.id };
  }
}

// The pair that's lit: the pinned one, or else the hovered one.
export const activePair = (s: PairState) => s.pinned ?? s.hover;

// The note whose row shows the highlight band: the hovered one, or else the pinned one. So while a
// pair is pinned, hovering another note still gives that note its band (its row only: its
// marker and chart mark stay at rest), and the pinned note's band goes until the pointer
// leaves (Adi, 2026-12-08).
export const highlightedNote = (s: PairState) => s.hover ?? s.pinned;
