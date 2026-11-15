import assert from "node:assert/strict";
import { test } from "node:test";
import { splitSeparators } from "./numbers";

test("splits decimals and thousands separators from digit runs", () => {
  assert.deepEqual(splitSeparators("1,201.5%"), [
    { text: "1", separator: false },
    { text: ",", separator: true },
    { text: "201", separator: false },
    { text: ".", separator: true },
    { text: "5%", separator: false },
  ]);
});

test("leaves numbers without separators whole", () => {
  assert.deepEqual(splitSeparators("−0"), [{ text: "−0", separator: false }]);
  assert.deepEqual(splitSeparators("42"), [{ text: "42", separator: false }]);
});

test("keeps signs and units with their digits", () => {
  assert.deepEqual(splitSeparators("−0.3 pts"), [
    { text: "−0", separator: false },
    { text: ".", separator: true },
    { text: "3 pts", separator: false },
  ]);
});
