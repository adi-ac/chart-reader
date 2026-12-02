"use client";
// MarkPager on /system (2026-12-02, the Walkthrough prototype), live: Back, Next and each marker
// move the current step. Eight claims and four limits, two of them whole-chart (striped while
// they aren't the current step).
import { useState } from "react";
import { MarkPager, type MarkPagerStep } from "@/components/ui";

const STEPS: MarkPagerStep[] = [
  ...["1", "2", "3", "4", "5", "6", "7", "8"].map((id) => ({ id, kind: "claim" as const })),
  { id: "A", kind: "limit" },
  { id: "B", kind: "limit" },
  { id: "C", kind: "limit", wholeChart: true },
  { id: "D", kind: "limit", wholeChart: true },
];

export function MarkPagerDemo() {
  const [current, setCurrent] = useState(0);
  return <MarkPager aria-label="Marks" steps={STEPS} current={current} onChange={setCurrent} />;
}
