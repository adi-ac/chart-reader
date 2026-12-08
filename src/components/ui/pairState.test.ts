// The mark-pair rules, driven by the events a browser sends for mouse, keyboard and touch.
// Run: npm run test:ui
import assert from "node:assert/strict";
import { test } from "node:test";
import { type PairEvent, type PairState, activePair, highlightedNote, initialPairState, pairReducer } from "./pairState";

const run = (events: PairEvent[], from: PairState = initialPairState) => events.reduce(pairReducer, from);
const enter = (id: string): PairEvent => ({ type: "enter", id });
const leave = (id: string): PairEvent => ({ type: "leave", id });
const toggle = (id: string): PairEvent => ({ type: "toggle", id });

// Events as MarkPairs sends them. Hover comes only from a mouse or pen; a touch pointer
// enters and leaves with every tap, so it's ignored.
//
// A tap on a mark or list marker: the button takes focus (blurring whatever had it), then
// the click toggles its pin.
const tapButton = (id: string, focused: string | null): PairEvent[] => [
  ...(focused && focused !== id ? [leave(focused)] : []),
  ...(focused === id ? [] : [enter(id)]),
  toggle(id),
];
// A tap on a note's text: nothing there takes focus, so the focused button blurs, then the
// note toggles its pin.
const tapNoteText = (id: string, focused: string | null): PairEvent[] => [
  ...(focused && focused !== id ? [leave(focused)] : []),
  toggle(id),
];

test("mouse: hovering lights a pair, leaving clears it", () => {
  assert.equal(activePair(run([enter("1")])), "1");
  assert.equal(activePair(run([enter("1"), leave("1")])), null);
});

test("hovering another pair doesn't light it over the pinned one", () => {
  const s = run([enter("1"), toggle("1"), leave("1"), enter("A")]);
  assert.equal(activePair(s), "1");
  assert.equal(activePair(pairReducer(s, leave("A"))), "1");
});

test("with nothing pinned, hovering lights the hovered pair again once the pin is let go", () => {
  const s = run([enter("1"), toggle("1"), enter("A"), toggle("1")]);
  assert.equal(activePair(s), "A");
});

test("touch: tapping a mark pins and lights it", () => {
  const s = run(tapButton("2", null));
  assert.deepEqual(s, { hover: "2", pinned: "2" });
  assert.equal(activePair(s), "2");
});

test("touch: tapping a pinned mark again unpins it and clears the lit pair", () => {
  // The mark keeps focus between the two taps, and focus is what lit it.
  const s = run([...tapButton("2", null), ...tapButton("2", "2")]);
  assert.deepEqual(s, { hover: null, pinned: null });
  assert.equal(activePair(s), null);
});

test("touch: tapping a note's text pins and lights it even while another mark has focus", () => {
  const s = run([...tapButton("2", null), ...tapNoteText("C", "2")]);
  assert.equal(activePair(s), "C");
  assert.equal(s.pinned, "C", "the pin moves from mark 2 to note C");
});

test("touch: tapping the same note's text again unpins it and clears it", () => {
  const s = run([...tapNoteText("C", null), ...tapNoteText("C", null)]);
  assert.equal(activePair(s), null);
});

test("mouse: clicking a note's text while a mark is pinned and focused moves the pin to the note", () => {
  // The pointer entered the note, the mousedown blurred the focused mark, and the click pinned
  // the note (2026-12-08).
  const s = run([enter("1"), toggle("1"), enter("C"), leave("1"), toggle("C")]);
  assert.equal(activePair(s), "C");
  assert.equal(s.pinned, "C");
});

test("a late blur from the old pair doesn't clear the new one", () => {
  assert.equal(activePair(run([enter("A"), enter("C"), leave("A")])), "C");
});

test("keyboard: focus lights, Enter pins, Enter again unpins and clears", () => {
  const pinned = run([enter("1"), toggle("1")]);
  assert.equal(activePair(pinned), "1");
  const unpinned = pairReducer(pinned, toggle("1"));
  assert.equal(activePair(unpinned), null);
});

test("keyboard: tabbing away from a pinned pair keeps it lit by the pin", () => {
  assert.equal(activePair(run([enter("1"), toggle("1"), leave("1")])), "1");
});

test("pinning another pair moves the pin", () => {
  assert.equal(run([toggle("1"), toggle("B")]).pinned, "B");
});

test("unpinning one pair leaves another pair's hover alone", () => {
  const s = run([toggle("1"), enter("A"), toggle("1")]);
  assert.deepEqual(s, { hover: "A", pinned: null });
});

test("while a pair is pinned, a hovered note still takes its row's band", () => {
  const s = run([enter("1"), toggle("1"), leave("1"), enter("A")]);
  assert.equal(highlightedNote(s), "A", "the hovered note's band");
  assert.equal(activePair(s), "1", "the pinned pair's marks");
  assert.equal(highlightedNote(pairReducer(s, leave("A"))), "1", "back to the pinned note's band");
});
