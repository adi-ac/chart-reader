// What "Download reading as image" puts in the image (select.ts): the key limits, the confirmed
// answers once each, and how many notes the image holds.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { ChartReading } from "@/lib/reading/contract";
import { type Answers, toReadingScreen } from "@/lib/reading/screen";
import { RECREATED_READINGS } from "@/samples/recreated/readings";
import { HOLDS, confirmedAnswers, imageContent, keyLimits } from "./select";

const image = { width: 560, height: 400 };
const screenOf = (reading: ChartReading, answers: Answers = {}) => {
  const r = toReadingScreen(reading, { image, answers });
  assert.ok(r.ok);
  return r.screen;
};

test("a trap is a key limit before any caveat, and causation comes last", () => {
  for (const { id, reading } of RECREATED_READINGS) {
    const screen = screenOf(reading);
    const kinds = new Map(reading.limits.map((l) => [l.id, l.kind]));
    const picked = keyLimits(reading, screen.limits, 3).map((l) => kinds.get(l.sourceId));
    if (reading.limits.some((l) => l.kind === "trap")) assert.equal(picked.includes("trap"), true, id);
    if (reading.limits.filter((l) => l.kind !== "causation").length >= 3) assert.equal(picked.includes("causation"), false, id);
  }
});

test("key limits keep the reading's order, so their letters run A, B…", () => {
  const { reading } = RECREATED_READINGS.find((r) => r.id === "eia-electricity-losses")!;
  const ids = keyLimits(reading, screenOf(reading).limits, 3).map((l) => l.id);
  assert.deepEqual(ids, [...ids].sort());
});

test("a confirmed answer shows once, however many notes carry it", () => {
  const q = ferryReading.questions[0];
  const screen = screenOf(ferryReading, { [q.id]: { choiceId: q.bestGuessChoiceId } });
  const carrying = [...screen.claims, ...screen.limits].filter((n) => n.status?.kind === "confirmed").length;
  assert.ok(carrying >= 1);
  assert.equal(confirmedAnswers(screen).length, 1);
  assert.match(confirmedAnswers(screen)[0], /^Confirmed: /);
});

test("no answers, no confirmed line", () => {
  assert.deepEqual(confirmedAnswers(screenOf(ferryReading)), []);
});

test("the image holds the first four claims and three key limits at most", () => {
  for (const { reading } of RECREATED_READINGS) {
    const screen = screenOf(reading);
    const c = imageContent(reading, screen);
    assert.equal(c.claims.length, Math.min(HOLDS.claims, screen.claims.length));
    assert.equal(c.limits.length, Math.min(HOLDS.limits, screen.limits.length));
    assert.deepEqual(c.claims, screen.claims.slice(0, c.claims.length));
    assert.equal(c.headline, screen.headline);
  }
});
