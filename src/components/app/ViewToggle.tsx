"use client";
// The view switch (2026-12-02, the Walkthrough prototype): Reading and Walkthrough as two icon
// toggle buttons in a floating pill, a group labelled "View", built like the theme switch
// (ThemeToggle): the same FloatingPill and IconButtons, so the same size, style and states. The
// chosen one is filled and pressed. Like the theme switch's, its buttons carry their names as
// accessible names only: IconButton has no tooltip (removed in 3d49d1b). It sits immediately left
// of the theme switch, and only while a reading is on screen (readingView.ts).
import { FloatingPill, IconButton, PlayIcon, ReadingIcon } from "@/components/ui";
import { type ReadingViewKind, chooseView, useReadingView } from "./readingView";

export function ViewToggle() {
  const { shown, view, options } = useReadingView();
  if (!shown) return null;
  // The Reading icon is a workbench option (2026-12-02); "/" has today's.
  const VIEWS: { view: ReadingViewKind; label: string; icon: React.ReactElement }[] = [
    { view: "reading", label: "Reading", icon: <ReadingIcon variant={options.icon} /> },
    { view: "walkthrough", label: "Walkthrough", icon: <PlayIcon /> },
  ];
  return (
    <FloatingPill role="group" aria-label="View">
      {VIEWS.map((v) => (
        <IconButton key={v.view} icon={v.icon} label={v.label} pressed={v.view === view} onClick={() => chooseView(v.view)} />
      ))}
    </FloatingPill>
  );
}
