// /test-screen: the full reading screen from Harbor 3 (docs/design/layout.md), built only
// from the design system's components. ferry-reading.ts is a contract reading, written by
// hand; toReadingScreen (src/lib/reading/screen.ts) turns it into what the screen renders,
// the path any reading takes. No AI call, nothing pasted. Not linked from the app, and
// noindex.
//
// The screen itself is ReadingView.tsx, shared with /test-questions; search it for GAP:
// something the system has no design for yet, left out or stood in for (docs/design/gaps.md). The decisions it was built on are in
// docs/decisions/reading.md. ?theme=light or ?theme=dark forces a mode, as everywhere (the
// root layout applies it).
//
// Under 1024px the header's text spans the content width and the chart sits under it. From
// 1024px (side:) the header and the chart share the notes' two columns: the overline,
// headline and subheading on the left, as wide as "What it shows", the chart filling the
// right (docs/design/layout.md).
import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NavBar } from "@/components/ui";
import { toReadingScreen } from "@/lib/reading/screen";
import chart from "@/app/test-screen/sample-chart.svg";
import { ferryAnswers, ferryReading } from "./ferry-reading";
import { ReadingView } from "@/components/app/ReadingView";

export const metadata: Metadata = {
  title: "Test screen",
  robots: { index: false, follow: false },
};

export default function TestScreen() {
  const result = toReadingScreen(ferryReading, { image: chart, answers: ferryAnswers });
  if (!result.ok) throw new Error(`The ferry reading has no screen: ${result.message}`);
  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      <ReadingView reading={result.screen} />
    </>
  );
}
