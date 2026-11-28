// readSchedule: a stored reading played at a real read's pace (timing.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import { READ_SPEED, readSchedule } from "./timing";

test("BLS productivity's stored token counts give the 50.5 s measured live", () => {
  const s = readSchedule(ferryReading, { call1: 881, call2: 3443 });
  assert.ok(Math.abs(s.doneMs - 50_500) < 600, `${s.doneMs}`);
  assert.ok(Math.abs(s.call1Ms - (READ_SPEED.firstTokenMs + (881 / 93) * 1000)) < 1);
});

test("call 2 thinks first, then writes the headline, the questions, each claim, then each limit", () => {
  const s = readSchedule(ferryReading, { call1: 1196, call2: 3838 });
  const order = [s.call1Ms, s.textMs, s.headlineMs, s.questionsMs, ...s.claimsMs, ...s.limitsMs, s.doneMs];
  for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `step ${i} goes back in time`);
  assert.equal(s.claimsMs.length, ferryReading.claims.length);
  assert.equal(s.limitsMs.length, ferryReading.limits.length);
  // Most of call 2 is thinking: the text starts well after call 2 does.
  assert.ok(s.textMs - s.call1Ms > (s.doneMs - s.call1Ms) / 2);
  assert.ok(Math.abs(s.limitsMs.at(-1)! - s.doneMs) < 1);
});

test("a path with no call 2 is done when call 1 is", () => {
  const s = readSchedule({ path: "not_supported", message: "Not supported yet.", detectedType: "map", supported: ["line"] } as never, { call1: 175, call2: null });
  assert.equal(s.doneMs, s.call1Ms);
  assert.deepEqual(s.claimsMs, []);
});
