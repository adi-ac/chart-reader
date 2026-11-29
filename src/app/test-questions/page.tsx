// /test-questions: the spotlight questions for the ferry, then the handoff into its reading
// (2026-11-23, docs/decisions/reading.md, "The spotlight question" and "The handoff"). The
// ferry reading (../test-screen/ferry-reading.ts) is a contract reading written by hand; its
// questions reach the page through toQuestionScreens and its reading through toReadingScreen,
// the path any reading takes. No AI call, nothing pasted. Not linked from the app, and noindex.
// ?theme=light or ?theme=dark forces a mode, as everywhere.
import type { Metadata } from "next";
import chart from "@/app/test-screen/sample-chart.svg";
import { ferryReading } from "../test-screen/ferry-reading";
import { QuestionsFlow } from "./QuestionsFlow";

export const metadata: Metadata = {
  title: "Test questions",
  robots: { index: false, follow: false },
};

export default function TestQuestions() {
  return <QuestionsFlow reading={ferryReading} image={chart} />;
}
