// pastelFor: the order pairs take the four pastels. Run: npm run test:ui
import assert from "node:assert/strict";
import { test } from "node:test";
import { pastelFor } from "./pastel";

// Token numbers to names, as in src/lib/color/palette.ts (mark-pair-1 … -4).
const name = { 1: "aqua", 2: "coral", 3: "lavender", 4: "apricot" } as const;
const run = (ids: string[]) => ids.map((id) => name[pastelFor(id)]);

test("claims take the pastels from the first, limits from the third", () => {
  assert.deepEqual(run(["1", "2", "3", "4", "5", "6", "7", "8", "9"]), [
    "aqua", "coral", "lavender", "apricot", "aqua", "coral", "lavender", "apricot", "aqua",
  ]);
  assert.deepEqual(run(["A", "B", "C", "D", "E"]), ["lavender", "apricot", "aqua", "coral", "lavender"]);
  assert.notEqual(pastelFor("1"), pastelFor("A"));
});

test("apricot and coral are never neighbors, in claims or limits", () => {
  const near = (a: string, b: string) => [a, b].sort().join() === "apricot,coral";
  for (const ids of [["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"], ["A", "B", "C", "D", "E", "F", "G"]]) {
    const names = run(ids);
    names.slice(1).forEach((n, i) => assert.ok(!near(names[i], n), `${ids[i]} → ${ids[i + 1]}: ${names[i]} → ${n}`));
  }
});
