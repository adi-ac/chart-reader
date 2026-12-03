"use client";
// The view switch (2026-12-02, the Walkthrough prototype): Reading and Walkthrough as two icon
// toggle buttons in a floating pill, a group labelled "View", built like the theme switch
// (ThemeToggle): the same FloatingPill and IconButtons, so the same size, style and states. The
// chosen one is filled and pressed. Its buttons carry their names as accessible names, and, on
// desktop, show them in a Tooltip under the switch on hover and keyboard focus (Adi, 2026-12-03;
// the workbench's "Switch tooltips" turns them off to compare). The theme switch has none. It sits
// immediately left of the theme switch, and only while a reading is on screen (readingView.ts).
import { FloatingPill, IconButton, PlayIcon, ReadingIcon, Tooltip, TooltipGroup, type TooltipTracking, type TooltipVariant } from "@/components/ui";
import { type ReadingViewKind, chooseView, useReadingView } from "./readingView";

// tooltipStyle: the workbench's "Tooltip style" (2026-12-03): Inverted, Adi's pick and the default,
// or the pill or Soft. tooltipTracking: its "Tooltip tracking", caption's +0.005em by default.
export function ViewToggle({
  tooltips = true,
  tooltipStyle = "inverted",
  tooltipTracking = "0.005",
}: {
  tooltips?: boolean;
  tooltipStyle?: TooltipVariant;
  tooltipTracking?: TooltipTracking;
}) {
  const { shown, view } = useReadingView();
  if (!shown) return null;
  const VIEWS: { view: ReadingViewKind; label: string; icon: React.ReactElement }[] = [
    { view: "reading", label: "Reading", icon: <ReadingIcon /> },
    { view: "walkthrough", label: "Walkthrough", icon: <PlayIcon /> },
  ];
  return (
    <FloatingPill role="group" aria-label="View">
      <TooltipGroup>
        {VIEWS.map((v) => {
          const button = <IconButton key={v.view} icon={v.icon} label={v.label} pressed={v.view === view} onClick={() => chooseView(v.view)} />;
          return tooltips ? (
            <Tooltip key={v.view} label={v.label} variant={tooltipStyle} tracking={tooltipTracking}>
              {button}
            </Tooltip>
          ) : (
            button
          );
        })}
      </TooltipGroup>
    </FloatingPill>
  );
}
