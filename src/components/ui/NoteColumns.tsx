"use client";
// NoteColumns: "What it shows" and "What it can't tell you", laid out. One column the full
// width of its parent below the reading breakpoint (on the reading, the content column inside
// the gutter), two equal columns from 900px (reading:), 48px apart either way.
//
// It also decides where the notes end. The note that ends lowest on the page has no line
// under it: side by side, that's the last note of the taller column (both, if they end
// level), while the shorter column keeps its own; stacked, it's the last note of the last
// list. A ResizeObserver re-measures whenever a column changes height (a resize, the fonts
// arriving). The line turns transparent rather than going away, so nothing moves by a pixel.
//
//   <NoteColumns>
//     <section aria-labelledby="shows" className="min-w-0">…</section>
//     <section aria-labelledby="cant" className="min-w-0">…</section>
//   </NoteColumns>
import { Children, type ReactNode, useEffect, useRef, useState } from "react";

export type NoteColumnsProps = {
  // The sections, each a SectionHeader and its NoteList.
  children: ReactNode;
};

const same = (a: boolean[], b: boolean[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export function NoteColumns({ children }: NoteColumnsProps) {
  const columns = Children.toArray(children);
  const wrappers = useRef<(HTMLDivElement | null)[]>([]);
  // Until it's measured, the last column ends lowest: always true stacked, and the usual
  // case side by side, so the server's HTML is nearly always already right.
  const [openEnd, setOpenEnd] = useState(() => columns.map((_, i) => i === columns.length - 1));

  useEffect(() => {
    const sections = wrappers.current.flatMap((w) => (w?.firstElementChild ? [w.firstElementChild] : []));
    const measure = () => {
      const bottoms = sections.map((s) => s.getBoundingClientRect().bottom);
      const lowest = Math.max(...bottoms);
      // Within a pixel counts as level: the hairline itself is 0.5px on dense screens.
      const next = bottoms.map((b) => lowest - b < 1);
      setOpenEnd((prev) => (same(prev, next) ? prev : next));
    };
    const observer = new ResizeObserver(measure);
    for (const s of sections) observer.observe(s);
    return () => observer.disconnect();
  }, [columns.length]);

  return (
    <div className="grid items-start gap-x-column gap-y-block reading:grid-cols-2">
      {columns.map((column, i) => (
        // display: contents, so each section stays the grid's item. NoteItem reads
        // data-open-end and clears its line if it's the last in its list.
        <div
          key={i}
          ref={(el) => {
            wrappers.current[i] = el;
          }}
          data-open-end={openEnd[i] || undefined}
          className="contents"
        >
          {column}
        </div>
      ))}
    </div>
  );
}
