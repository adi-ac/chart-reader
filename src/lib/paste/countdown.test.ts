// The real read's countdown words (countdown.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { READ_ESTIMATE_MS, countdownWords } from "./countdown";

test("counts down whole seconds from the estimate, 'second' when there's one", () => {
  assert.equal(READ_ESTIMATE_MS, 60_000);
  assert.equal(countdownWords(0), "Estimated time remaining: 60 seconds");
  assert.equal(countdownWords(400), "Estimated time remaining: 60 seconds");
  assert.equal(countdownWords(1000), "Estimated time remaining: 59 seconds");
  assert.equal(countdownWords(58_000), "Estimated time remaining: 2 seconds");
  assert.equal(countdownWords(59_000), "Estimated time remaining: 1 second");
  assert.equal(countdownWords(59_999), "Estimated time remaining: 1 second");
});

test("never shows 0 or a negative number: 'Almost done', then 'Taking longer than usual' 30 s past", () => {
  assert.equal(countdownWords(60_000), "Almost done");
  assert.equal(countdownWords(89_999), "Almost done");
  assert.equal(countdownWords(90_000), "Taking longer than usual");
  for (let ms = 0; ms < 200_000; ms += 250) assert.doesNotMatch(countdownWords(ms), /\b0 seconds|-\d/);
});

test("the loader's words move on every third of the estimate: 20 s each", () => {
  assert.equal(READ_ESTIMATE_MS / 3, 20_000);
});
