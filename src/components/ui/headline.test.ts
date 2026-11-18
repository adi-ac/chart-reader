// A one-sentence headline loses its final period; anything else keeps its punctuation.
// Run: npm run test:ui
import assert from "node:assert/strict";
import { test } from "node:test";
import { dropFinalPeriod, splitFirstSentence } from "./headline";

const drops = (from: string, to: string) => assert.equal(dropFinalPeriod(from), to);
const keeps = (text: string) => assert.equal(dropFinalPeriod(text), text);

test("a one-sentence headline loses its final period", () => {
  drops(
    "The ferry carries about 26,500 riders a day, more than before its 2020 drop.",
    "The ferry carries about 26,500 riders a day, more than before its 2020 drop",
  );
  drops("Shares fell about 30% from the October high.", "Shares fell about 30% from the October high");
});

test("decimals and percentages aren't sentence ends", () => {
  drops("The average fare rose from $2.50 to about $3.40.", "The average fare rose from $2.50 to about $3.40");
  drops("Renewables made up 33.8% of generation, coal 33.0%.", "Renewables made up 33.8% of generation, coal 33.0%");
  drops("The index sits near 116.5.", "The index sits near 116.5");
});

test("an abbreviation inside the sentence isn't a sentence end", () => {
  drops("Daily passenger volume at U.S. airports is back above 2019 levels.", "Daily passenger volume at U.S. airports is back above 2019 levels");
  drops("Overdose deaths peaked in Dec. 2025 at 70% of the total.", "Overdose deaths peaked in Dec. 2025 at 70% of the total");
  drops("Exports were No. 1 by value in 2024.", "Exports were No. 1 by value in 2024");
  drops(
    "Synthetic opioids were involved in 54% of U.S. overdose deaths in the 12 months to Dec. 2025, down from a printed peak of 70% in Jun.–Oct. 2023.",
    "Synthetic opioids were involved in 54% of U.S. overdose deaths in the 12 months to Dec. 2025, down from a printed peak of 70% in Jun.–Oct. 2023",
  );
});

test("a period that belongs to the last word stays", () => {
  keeps("Shares rose fastest in the U.S.");
  keeps("Revenue doubled at Apple Inc.");
  keeps("Most trips start before 9 a.m.");
});

test("a headline of two or more sentences keeps every period", () => {
  keeps(
    "By the chart’s printed labels, renewables (33.8%) are just ahead of coal (33.0%) in share of global electricity at the latest point shown. Coal had the largest share from 2000 until then.",
  );
  keeps(
    "Daily passenger volume at U.S. airports is back above 2019 levels, at roughly 2.7 million a day in early 2026. The airline fare index sits near 116, about 16% above February 2020. These are two separate measures on two separate scales.",
  );
  keeps("Shares fell 30%. They have since recovered half of it.");
  keeps("Is the drop real? The axis starts at $160.");
  keeps("Prices doubled! Most of it came in 2024.");
});

test("an initialism followed by a capital counts as a sentence end, so the period stays", () => {
  // "the U.S. Prices rose" can't be told from "U.S. Steel rose" without reading it, so the
  // helper keeps the period rather than guess.
  keeps("Imports grew fastest in the U.S. Prices rose everywhere.");
});

test("a question or exclamation mark is never removed", () => {
  keeps("Did ridership recover after 2020?");
  keeps("Ridership tripled in four years!");
});

test("ellipses, quoted endings and headlines without a period are left alone", () => {
  keeps("Ridership kept climbing...");
  keeps("Ridership kept climbing…");
  keeps("The chart calls it “a record.”");
  keeps("Ridership tripled in four years");
  keeps("");
});

test("trailing space doesn't stop the rule", () => {
  drops("Ridership tripled in four years. ", "Ridership tripled in four years");
});

test("splitFirstSentence splits after the first sentence, by the same rule", () => {
  assert.deepEqual(
    splitFirstSentence("Fares rose 16% since Feb. 2020. Passengers stayed near the highs."),
    ["Fares rose 16% since Feb. 2020.", "Passengers stayed near the highs."],
  );
  assert.deepEqual(splitFirstSentence("Shares fell about 30% from the October high."), [
    "Shares fell about 30% from the October high.",
    null,
  ]);
  assert.deepEqual(splitFirstSentence("Why did it fall? “Costs,” it says."), ["Why did it fall?", "“Costs,” it says."]);
  assert.deepEqual(splitFirstSentence("It said “yes.” Then it rose."), ["It said “yes.”", "Then it rose."]);
  assert.deepEqual(splitFirstSentence("Renewables reached 33.8% in Dec. 2025"), ["Renewables reached 33.8% in Dec. 2025", null]);
});
