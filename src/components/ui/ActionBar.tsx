// ActionBar: the row of actions at the bottom of a reading, under its notes. No fill and
// no box: space above it and one hairline, like a section header's. Under 640px the buttons
// stack full width with the first child on top; from 640px they sit in one row at the right
// edge with the first child last, so the main action ends the row.
//
// Put the main action first: it's first for a keyboard and a screen reader at every width.
// Each Button takes size="action" and width="full-on-phone".
//
//   <ActionBar aria-label="Reading actions">
//     <Button variant="secondary" size="action" width="full-on-phone">Copy reading as image</Button>
//     <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
//   </ActionBar>
import type { ReactNode } from "react";

export type ActionBarProps = {
  // Names the group: "Reading actions".
  "aria-label": string;
  // Buttons, the main action first. On the reading: Copy (secondary), then Read another
  // chart (text), both size="action".
  children: ReactNode;
};

export function ActionBar({ children, ...props }: ActionBarProps) {
  return (
    <div
      role="group"
      {...props}
      className="hairline-above flex flex-col items-start gap-inline pt-4 sm:flex-row-reverse sm:flex-wrap sm:items-center"
    >
      {children}
    </div>
  );
}
