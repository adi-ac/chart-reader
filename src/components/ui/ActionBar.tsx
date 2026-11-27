// ActionBar: the bar of actions at the bottom of a reading, under its notes. No fill and
// no box: one hairline on top that runs the full width of the window, edge to edge, and the
// buttons inside the content column under it, 20px (bar) above them and 32px (bar-end) under
// them; on a phone the device's safe area goes on top of the 32px. Place it
// outside the content column, as the last thing in <main>: it sets its own column
// (max-w-page, the gutter), as NavBar does.
//
// Under 640px the buttons stack full width, 48px tall (the bar is 157px: 1 + 20 + 48 + 8 + 48
// + 32); from 640px they sit in one row at the content column's left edge, 38px tall (91px). Both draw the children in code order, so the keyboard, a screen
// reader and the eye meet them in the same order at every width.
//
// Put the main action first: it starts the row at the column's edge, and it tops the stack
// on a phone. Each Button takes size="action" and width="full-on-phone".
//
//   <ActionBar aria-label="Reading actions">
//     <Button variant="secondary" size="action" width="full-on-phone">Download reading as image</Button>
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
    <div className="hairline-above w-full">
      <div
        role="group"
        {...props}
        className="mx-auto flex w-full max-w-page flex-col gap-inline px-gutter pt-bar pb-bar-end sm:flex-row sm:flex-wrap sm:items-center"
      >
        {children}
      </div>
    </div>
  );
}
