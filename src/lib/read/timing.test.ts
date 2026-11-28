// readDuration: a stored reading played at a real read's pace (timing.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import { readDuration } from "./timing";

test("BLS productivity's stored token counts give the 50.5 s measured live", () => {
  assert.ok(Math.abs(readDuration(ferryReading, { call1: 881, call2: 3443 }) - 50_500) < 600);
});

test("a path with no call 2 is done when call 1 is", () => {
  const notSupported = { path: "not_supported", message: "Not supported yet.", detectedType: "map", supported: ["line"] } as never;
  assert.ok(Math.abs(readDuration(notSupported, { call1: 175, call2: null }) - (2000 + (175 / 93) * 1000)) < 1);
});
