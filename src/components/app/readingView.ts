// Which view of the final reading is on screen: the reading as it is ("reading", the default) or
// the Walkthrough ("walkthrough", a prototype, 2026-12-02), and whether a reading is on screen at
// all. The view switch sits in the header row (page.tsx, the workbench), outside the flow that
// shows the reading (PasteFlow → Questions), so the two share this small store rather than props.
// The switch shows only while a reading is on screen; every new reading opens on "reading".
//
// The store also holds the Walkthrough's options, which only the workbench's panel changes
// (/proto/paste, 2026-12-02): "/" always has the defaults, the current design.
import { useSyncExternalStore } from "react";
import type { PagerGap, PagerOverflow } from "@/components/ui/MarkPager";
import type { ReadingIconVariant } from "@/components/ui/icons";

export type ReadingViewKind = "reading" | "walkthrough";

// Decided on the workbench (Adi, 2026-12-02) and no longer options: Back/Next primary, the band's
// 4px radius and 1.33px edge, 28px markers. Still open there:
export type WalkthroughOptions = {
  // The space between the pager's markers (MarkPager gap): "current", 4px on phones, 8px from 640px.
  gap: PagerGap;
  // When the claims don't fit one row (MarkPager overflow): "wrap", today's.
  overflow: PagerOverflow;
  // The view switch's Reading icon (ReadingIcon variant): "article", today's.
  icon: ReadingIconVariant;
};
export const DEFAULT_WALKTHROUGH: WalkthroughOptions = { gap: "current", overflow: "wrap", icon: "article" };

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
