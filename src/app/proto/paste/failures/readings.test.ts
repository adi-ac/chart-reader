// The Failures set's readings (failures/README.md): each honours the contract; the two stand-ins
// keep their stored run's text exactly, with only the regions measured again; the crop and
// not-supported readings are their stored runs unchanged.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Reading } from "@/lib/reading/contract";
import { validateReading } from "@/lib/reading/validate";

const dir = "src/app/proto/paste/failures";
const load = (name: string) => JSON.parse(readFileSync(`${dir}/${name}.reading.json`, "utf8")).reading as Reading;
const run = (path: string) => JSON.parse(readFileSync(path, "utf8")).outcome.reading as Reading;
// Everything but the regions.
const words = (r: unknown) => JSON.stringify(r, (k, v) => (k === "region" || (k === "evidence" && Array.isArray(v) && v.every((e) => "x" in e)) ? undefined : v));

const SOURCES: Record<string, string | null> = {
  "legend-missing": "eval/results/2026-11-15T20-22-15-324Z/runs/cropped-legend_0273.jpg__1.json",
  "blurry-photo": "eval/results/2026-11-15T20-22-15-324Z/runs/blurry-photo_0330_simulated.jpg__1.json",
  "unreadable-photo": null,
  "multi-chart": "eval/results/2026-11-15T20-22-15-324Z/runs/multi-chart_0283.jpg__1.json",
  "polar-area": "eval/results/2026-11-15T17-09-29-608Z-holdout/runs/holdout__holdout-rose_34852.jpg__1.json",
  "not-a-chart": null,
};

for (const [name, source] of Object.entries(SOURCES)) {
  test(`${name}: honours the contract`, () => {
    assert.deepEqual(validateReading(load(name)), []);
  });
  if (source) {
    test(`${name}: keeps its stored run's text exactly`, () => {
      assert.equal(words(load(name)), words(run(source)));
    });
  } else if (name === "not-a-chart") {
    test(`${name}: is hand-written, not supported, not a chart`, () => {
      const r = load(name);
      assert.equal(r.path, "not_supported");
      if (r.path === "not_supported") assert.equal(r.detectedType, "abstract illustration");
    });
  } else {
    test(`${name}: is hand-written, can't read it at all: no chart, no claims, no limits`, () => {
      const r = load(name);
      assert.equal(r.path, "cant_read_reliably");
      if (r.path === "cant_read_reliably") {
        assert.equal(r.chart, null);
        assert.deepEqual(r.claims, []);
        assert.deepEqual(r.limits, []);
      }
    });
  }
}

test("the crop and not-supported readings are their stored runs unchanged", () => {
  assert.deepEqual(load("multi-chart"), run(SOURCES["multi-chart"]!));
  assert.deepEqual(load("polar-area"), run(SOURCES["polar-area"]!));
});
