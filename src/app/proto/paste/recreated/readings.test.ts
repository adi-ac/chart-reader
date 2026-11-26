// The nine Real samples' stored readings on their recreated SVGs: each honours the contract,
// keeps its stored text exactly, and maps to the screen with no warnings (marks 44px apart at
// 320px, each beside its region).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { toReadingScreen } from "@/lib/reading/screen";
import { validateReading } from "@/lib/reading/validate";
import { RECREATED_READINGS } from "./readings";

const image = { width: 560, height: 400 };
// Everything but the regions, to compare with the stored reading.
const words = (r: unknown) => JSON.stringify(r, (k, v) => (k === "region" || k === "evidence" && Array.isArray(v) && v.every((e) => "x" in e) ? undefined : v));

for (const { id, reading } of RECREATED_READINGS) {
  test(`${id}: honours the contract`, () => {
    assert.deepEqual(validateReading(reading), []);
  });

  test(`${id}: keeps the stored reading's text exactly`, () => {
    const stored = JSON.parse(readFileSync(`samples/${id}.reading.json`, "utf8")).reading;
    assert.equal(words(reading), words(stored));
  });

  test(`${id}: maps to the screen with no warnings`, () => {
    const r = toReadingScreen(reading, { image });
    assert.ok(r.ok, id);
    if (r.ok) assert.deepEqual(r.warnings, [], id);
  });
}
