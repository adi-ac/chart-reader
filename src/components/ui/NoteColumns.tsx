// NoteColumns: "What it shows" and "What it can't tell you", laid out. One column the full
// width of its parent below the reading breakpoint (on the reading, the content column inside
// the gutter), two equal columns from 900px (reading:), 48px apart either way. The last note
// in each list has no line under it; NoteItem does that, at every width.
//
//   <NoteColumns>
//     <section aria-labelledby="shows" className="min-w-0">…</section>
//     <section aria-labelledby="cant" className="min-w-0">…</section>
//   </NoteColumns>
import type { ReactNode } from "react";

export type NoteColumnsProps = {
  // The sections, each a SectionHeader and its NoteList.
  children: ReactNode;
};

export function NoteColumns({ children }: NoteColumnsProps) {
  return <div className="grid items-start gap-x-column gap-y-block reading:grid-cols-2">{children}</div>;
}
