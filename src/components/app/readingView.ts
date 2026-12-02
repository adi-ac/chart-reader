// Which view of the final reading is on screen: the reading as it is ("reading", the default) or
// the Walkthrough ("walkthrough", a prototype, 2026-12-02), and whether a reading is on screen at
// all. The view switch sits in the header row (page.tsx, the workbench), outside the flow that
// shows the reading (PasteFlow → Questions), so the two share this small store rather than props.
// The switch shows only while a reading is on screen; every new reading opens on "reading".
//
// The store also holds the Walkthrough's options, which only the workbench's panel changes
// (/proto/paste, 2026-12-02): "/" always has the defaults, the current design.
import { useSyncExternalStore } from "react";
import type { BandTransition } from "@/components/ui/ChartBand";

export type ReadingViewKind = "reading" | "walkthrough";

// Decided on the workbench (Adi, 2026-12-02) and no longer options: Back/Next primary, the band's
// 4px radius and 1.33px edge, 28px markers 12px apart, a row that scrolls when it doesn't fit, the
// Notes icon. Still open there:
export type WalkthroughOptions = {
  // The visible gap from the subheading's baseline to the chart: "48" (block, today's, the same as
  // the chart → the note), "44", "36" or "32" (Walkthrough.tsx).
  headGap: "48" | "44" | "36" | "32";
  // How the band goes from one claim to the next (ChartBand transition): "glide", today's.
  bandTransition: BandTransition;
};
export const DEFAULT_WALKTHROUGH: WalkthroughOptions = { headGap: "48", bandTransition: "glide" };

type State = { shown: boolean; view: ReadingViewKind; options: WalkthroughOptions };
let state: State = { shown: false, view: "reading", options: DEFAULT_WALKTHROUGH };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const server: State = { shown: false, view: "reading", options: DEFAULT_WALKTHROUGH };

export const useReadingView = () => useSyncExternalStore(subscribe, () => state, () => server);
export const chooseView = (view: ReadingViewKind) => set({ view });
/** The reading calls this when it appears (true) and when it goes (false). Either way the view
 *  goes back to the default, so the next reading opens as the reading. */
export const showReading = (shown: boolean) => set({ shown, view: "reading" });
/** The workbench's panel. */
export const setWalkthroughOptions = (options: Partial<WalkthroughOptions>) => set({ options: { ...state.options, ...options } });
