// ActionBar: the row of actions at the bottom of a reading, under its notes. No fill, no box
// and no line: the section space above it separates it from the notes, whose last item
// already ends on a hairline. Under 640px the buttons stack full width; from 640px they sit
// in one row at the right edge. Both draw the children in code order, so the keyboard, a
// screen reader and the eye meet them in the same order at every width.
//
// Put the main action last: it ends the row, and it sits at the bottom of the stack on a
// phone, nearest the thumb. Each Button takes size="action" and width="full-on-phone".
//
//   <ActionBar aria-label="Reading actions">
//     <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
//     <Button variant="secondary" size="action" width="full-on-phone">Copy reading as image</Button>
//   </ActionBar>
import type { ReactNode } from "react";

export type ActionBarProps = {
  // Names the group: "Reading actions".
  "aria-label": string;
  // Buttons, the main action last. On the reading: Read another chart (text), then Copy
  // (secondary), both size="action".
  children: ReactNode;
};

export function ActionBar({ children, ...props }: ActionBarProps) {
  return (
    <div role="group" {...props} className="flex flex-col gap-inline sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
      {children}
    </div>
  );
}
