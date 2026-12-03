// Which view of the final reading is on screen: the reading as it is ("reading", the default) or
// the Walkthrough ("walkthrough", a prototype, 2026-12-02), and whether a reading is on screen at
// all. The view switch sits in the header row (page.tsx, the workbench), outside the flow that
// shows the reading (PasteFlow → Questions), so the two share this small store rather than props.
// The switch shows only while a reading is on screen; every new reading opens on "reading".
//
// Decided for the Walkthrough: the subheading → chart gap at 48px (Adi, 2026-12-02), Back/Next
// primary, the band's 4px radius and 1.33px edge, 28px markers 12px apart, a row that scrolls when
// it doesn't fit, the Notes icon, Clean overlap between claims and an icon-only view switch.
//
// Open (Adi, 2026-12-03): the Walkthrough's desktop layout, from 1024px, a workbench option
// (wlayout=). "center", the default and what "/" shows: the questions page's column, centered
// between the header row and the bar. "top": the same, from the top, as the reading starts.
// "side": the reading's two columns, the header and the claim on the left and the chart on the
// right, where the reading has them. "beside": the header on top, then the chart with the claim
// beside it. Under 1024px every option is the same.
import { useSyncExternalStore } from "react";
export type ReadingViewKind = "reading" | "walkthrough";
export type WalkthroughLayout = "center" | "top" | "side" | "beside";

type State = { shown: boolean; view: ReadingViewKind; walkthroughLayout: WalkthroughLayout };
let state: State = { shown: false, view: "reading", walkthroughLayout: "center" };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const server: State = { shown: false, view: "reading", walkthroughLayout: "center" };

export const useReadingView = () => useSyncExternalStore(subscribe, () => state, () => server);
export const chooseView = (view: ReadingViewKind) => set({ view });
/** The workbench's Walkthrough layout option (wlayout=). */
export const setWalkthroughLayout = (walkthroughLayout: WalkthroughLayout) => set({ walkthroughLayout });
/** The reading calls this when it appears (true) and when it goes (false). Either way the view
 *  goes back to the default, so the next reading opens as the reading. */
export const showReading = (shown: boolean) => set({ shown, view: "reading" });
