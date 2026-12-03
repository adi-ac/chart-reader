"use client";
// The view switch (2026-12-02, the Walkthrough prototype): Reading and Walkthrough as two icon
// toggle buttons in a floating pill, a group labelled "View", built like the theme switch
// (ThemeToggle): the same FloatingPill and IconButtons, so the same size, style and states. The
// chosen one is filled and pressed. Its buttons carry their names as accessible names, and, on
// desktop, show them in a Tooltip under the switch on hover and keyboard focus (Adi, 2026-12-03).
// The theme switch has none. It sits
// immediately left of the theme switch, and only while a reading is on screen (readingView.ts).
//
// Phones and tablets only (Adi, 2026-12-03): from 1024px (side) the switch is hidden and the
// Walkthrough is off, so desktops show the reading alone. A window widened past 1024px while the
// Walkthrough is on goes back to the reading, since there'd be no switch to leave it by.
import { useEffect } from "react";
import { FloatingPill, IconButton, PlayIcon, ReadingIcon, Tooltip, TooltipGroup } from "@/components/ui";
import { type ReadingViewKind, chooseView, useReadingView } from "./readingView";

// The side breakpoint (--breakpoint-side, globals.css).
const DESKTOP = "(width >= 64rem)";

export function ViewToggle() {
  const { shown, view } = useReadingView();
  // At a desktop width the view is always the reading.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const toReading = () => {
      if (mq.matches) chooseView("reading");
    };
    toReading();
    mq.addEventListener("change", toReading);
    return () => mq.removeEventListener("change", toReading);
  }, [shown]);
  if (!shown) return null;
  const VIEWS: { view: ReadingViewKind; label: string; icon: React.ReactElement }[] = [
    { view: "reading", label: "Reading", icon: <ReadingIcon /> },
    { view: "walkthrough", label: "Walkthrough", icon: <PlayIcon /> },
  ];
  // Hidden from 1024px (side:hidden): phones and tablets only.
  return (
    <div className="side:hidden">
      <FloatingPill role="group" aria-label="View">
        <TooltipGroup>
          {VIEWS.map((v) => (
            <Tooltip key={v.view} label={v.label}>
              <IconButton icon={v.icon} label={v.label} pressed={v.view === view} onClick={() => chooseView(v.view)} />
            </Tooltip>
          ))}
        </TooltipGroup>
      </FloatingPill>
    </div>
  );
}
