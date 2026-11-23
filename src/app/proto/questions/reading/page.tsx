// PROTOTYPE (2026-11-22): /proto/questions/reading, the reading after /proto/questions: the
// /test-screen reading (ReadingParts.tsx) on the prototype's reading (the ferry with a
// stand-in question, ../reading.ts), with the answers from the URL applied through
// toReadingScreen. A choice other than the best guess needs a re-read, which isn't built
// (gaps.md 26): its notes stay on the best guess, unconfirmed, and a line under the chart
// says so. The Today handoff (2026-11-23) lands here, so the handoff picker shows here too.
// Not linked, and noindex. Delete src/app/proto with the prototype.
import type { Metadata } from "next";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NavBar } from "@/components/ui";
import { toReadingScreen } from "@/lib/reading/screen";
import chart from "@/app/components/sample-chart.svg";
import { answersFromSearch, forScreen, protoReading } from "../reading";
import { ReadingMain } from "../ReadingParts";
import { ReadingPicker } from "../Harness";
import "../questions.css";

export const metadata: Metadata = {
  title: "Reading",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// The answers come from the URL, which is only known per request, so the screen renders
// inside Suspense.
export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense>
      <ProtoReading searchParams={searchParams} />
    </Suspense>
  );
}

async function ProtoReading({ searchParams }: { searchParams: SearchParams }) {
  const { screenAnswers, offGuess } = forScreen(answersFromSearch(await searchParams));
  const result = toReadingScreen(protoReading, { image: chart, answers: screenAnswers });
  if (!result.ok) throw new Error(`The prototype reading has no screen: ${result.message}`);
  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      <ReadingMain screen={result.screen} offGuess={offGuess.length > 0} />
      <ReadingPicker />
    </>
  );
}
