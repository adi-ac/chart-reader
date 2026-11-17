"use client";
// NoteList, NoteItem, NoteText, NoteMeta, NoteRange: one compound component, as separate
// named exports so server components can render them. The claims ("What it shows") or limits ("What it can't tell you"). Each item has
// its mark, the note's text and a meta row. Hovering or focusing an item activates its mark
// pair; the band behind it and both marks light up together. Wrap in <MarkPairs> with the
// ChartFigure so the chart mark follows.
//
//   <NoteList kind="claim" aria-labelledby="shows">
//     <NoteItem id="1" description="Show claim 1 on the chart">
//       <NoteText>In 2019 the ferry carried about 24,000 riders a day…</NoteText>
//       <NoteMeta>
//         <Tag kind="read-off-chart" />
//         <NoteRange>Mid-2019</NoteRange>
//         <Link href="#" variant="meta">Not right?</Link>
//       </NoteMeta>
//     </NoteItem>
//   </NoteList>
import { type FocusEvent, type ReactNode, createContext, useContext } from "react";
import { cx } from "./cx";
import { type MarkKind, Mark, pastelFor, useMarkPair } from "./Mark";

const KindContext = createContext<MarkKind | null>(null);

export type NoteListProps = {
  kind: MarkKind;
  "aria-labelledby"?: string;
  children: ReactNode;
};

export function NoteList({ kind, children, ...props }: NoteListProps) {
  const List = kind === "claim" ? "ol" : "ul";
  return (
    <KindContext.Provider value={kind}>
      <List className="flex flex-col" {...props}>
        {children}
      </List>
    </KindContext.Provider>
  );
}

export type NoteItemProps = {
  // The pair's id, shared with its chart mark: "1"–"9" for claims, "A"–"E" for limits.
  id: string;
  // The marker button's label, e.g. "Show claim 1 on the chart". A limit that covers the
  // whole chart has no chart mark: say so ("Limit E covers the whole chart").
  description: string;
  children: ReactNode;
};

export function NoteItem({ id, description, children }: NoteItemProps) {
  const kind = useContext(KindContext);
  if (!kind) throw new Error("NoteItem must be inside a NoteList");
  const pair = useMarkPair(id);
  // Focus anywhere in the item (its marker, or the link in its meta row) activates the pair.
  const onBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) pair.focusProps.onBlur();
  };
  return (
    <li
      data-active={pair.active || undefined}
      onFocus={pair.focusProps.onFocus}
      onBlur={onBlur}
      {...pair.hoverProps}
      className={cx(
        "hairline relative isolate flex gap-marker py-item",
        // The band bleeds past the text without moving the hairlines.
        "before:absolute before:-inset-x-highlight before:inset-y-1 before:-z-10 before:rounded-highlight before:bg-highlight before:opacity-0",
        "before:transition-opacity before:duration-150 before:ease-out motion-reduce:before:transition-none data-active:before:opacity-100",
      )}
    >
      {/* One body line tall, so the mark centers on the note's first line whatever the
          body line height. */}
      <span className="flex h-lh shrink-0 items-center text-body">
        <button
          type="button"
          aria-label={description}
          aria-pressed={pair.pinned}
          onClick={pair.togglePin}
          className={cx(
            "grid cursor-pointer focus-visible:outline-offset-(--focus-ring-offset-mark)",
            kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
          )}
        >
          <Mark kind={kind} placement="list" label={id} pastel={pastelFor(id)} active={pair.active} />
        </button>
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

export function NoteText({ children }: { children: ReactNode }) {
  return <p className="text-body text-ink">{children}</p>;
}

export function NoteMeta({ children }: { children: ReactNode }) {
  return <div className="mt-meta flex flex-wrap items-center gap-x-meta gap-y-inline">{children}</div>;
}

// The span of the chart a note covers, e.g. "Jan → Jul" or "Mid-2019".
export function NoteRange({ children }: { children: ReactNode }) {
  return <span className="text-caption text-ink-muted">{children}</span>;
}

