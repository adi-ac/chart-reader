// Which view of the final reading is on screen: the reading as it is ("reading", the default) or
// the Walkthrough ("walkthrough", a prototype, 2026-12-02), and whether a reading is on screen at
// all. The view switch sits in the header row (page.tsx, the workbench), outside the flow that
// shows the reading (PasteFlow → Questions), so the two share this small store rather than props.
// The switch shows only while a reading is on screen; every new reading opens on "reading".
//
// The Walkthrough has no workbench options left: the last, the subheading → chart gap, was decided
// at 48px (Adi, 2026-12-02), as were Back/Next primary, the band's 4px radius and 1.33px edge, 28px
// markers 12px apart, a row that scrolls when it doesn't fit, the Notes icon, Clean overlap between
// claims and an icon-only view switch.
//
// Open (Adi, 2026-12-03): the reading has the Walkthrough's bands now, shown while a pair is active
// (ReadingMarks). Its dashed range outlines are a workbench option (outlines=): off, the default,
// as in the Walkthrough, or on, as the reading had them.
import { useSyncExternalStore } from "react";
export type ReadingViewKind = "reading" | "walkthrough";

type State = { shown: boolean; view: ReadingViewKind; readingOutlines: boolean };
let state: State = { shown: false, view: "reading", readingOutlines: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const server: State = { shown: false, view: "reading", readingOutlines: false };

export const useReadingView = () => useSyncExternalStore(subscribe, () => state, () => server);
export const chooseView = (view: ReadingViewKind) => set({ view });
/** The workbench's option for the reading's dashed range outlines (outlines=). */
export const setReadingOutlines = (readingOutlines: boolean) => set({ readingOutlines });
/** The reading calls this when it appears (true) and when it goes (false). Either way the view
 *  goes back to the default, so the next reading opens as the reading. */
export const showReading = (shown: boolean) => set({ shown, view: "reading" });
