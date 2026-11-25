// The nine drawn samples' readings (SPEC.md): each honours the contract, maps to the screen with
// no warnings (marks 44px apart at 320px, each beside its region) whatever the answers, and
// keeps each question's affected claims in step with the claims that depend on it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Answers } from "@/lib/reading/screen";
import { toQuestionScreens, toReadingScreen } from "@/lib/reading/screen";
import { validateReading } from "@/lib/reading/validate";
import { DRAWN_READINGS } from "./readings";

const image = { width: 560, height: 400 };

for (const { id, reading } of DRAWN_READINGS) {
  test(`${id}: honours the contract`, () => {
    assert.deepEqual(validateReading(reading), []);
    assert.ok(reading.questions.length >= 1 && reading.questions.length <= 2, "one or two questions");
    assert.ok(reading.claims.length >= 3 && reading.claims.length <= 4, "three or four claims");
    assert.ok(reading.limits.length >= 3 && reading.limits.length <= 5, "three to five limits");
  });

  test(`${id}: each question affects exactly the claims that depend on it`, () => {
    for (const q of reading.questions) {
      const dependents = reading.claims.filter((c) => c.dependsOnQuestionIds.includes(q.id)).map((c) => c.id);
      assert.deepEqual([...q.affectsClaimIds].sort(), dependents.sort(), q.id);
    }
  });

  test(`${id}: maps to the screen with no warnings, open, skipped or answered`, () => {
    const ids = reading.questions.map((q) => q.id);
    const all = (a: (q: (typeof reading.questions)[number]) => Answers[string]): Answers =>
      Object.fromEntries(reading.questions.map((q) => [q.id, a(q)]));
    for (const answers of [{}, all(() => "skipped"), all((q) => ({ choiceId: q.bestGuessChoiceId }))]) {
      const r = toReadingScreen(reading, { image, answers });
      assert.ok(r.ok, `${id} ${JSON.stringify(answers)}`);
      if (r.ok) assert.deepEqual(r.warnings, [], `${id} ${JSON.stringify(answers)}`);
    }
    assert.equal(toQuestionScreens(reading).length, ids.length);
  });
}
