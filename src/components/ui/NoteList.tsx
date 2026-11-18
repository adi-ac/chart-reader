"use client";
// NoteList, NoteItem, NoteText, NoteMeta, NoteRange: one compound component, as separate
// named exports so server components can render them. The claims ("What it shows") or
// limits ("What it can't tell you"). Each item has
// its mark, the note's text, a meta row and the hairline under it (except the note that ends
// lowest on the page, inside NoteColumns). Hovering or focusing an item activates its mark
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
import { type FocusEvent, type MouseEvent, type ReactNode, createContext, useContext, useRef } from "react";
import { cx } from "./cx";
import { type MarkKind, Mark, pastelFor, useMarkPair } from "./Mark";

const KindContext = createContext<MarkKind | null>(null);
// The item's pair id, so its NoteText can take the id its chart mark describes itself by.
const ItemContext = createContext<string | null>(null);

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
  // On touch there's no hover, so a tap on the note's text pins its pair, as a tap on its
  // marker does. A mouse click on the text doesn't (it may be selecting), and taps on the
  // marker or the meta link do their own thing.
  const pointer = useRef<string>("");
  const onClick = (e: MouseEvent<HTMLLIElement>) => {
    if (pointer.current === "touch" && !(e.target as Element).closest("button, a")) pair.togglePin();
  };
  return (
    <li
      data-active={pair.active || undefined}
      onFocus={pair.focusProps.onFocus}
      onBlur={onBlur}
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={onClick}
      {...pair.hoverProps}
      className={cx(
        "hairline relative isolate flex gap-marker py-item",
        // The note that ends lowest on the page has no line under it: NoteColumns marks its
        // column. Transparent, not removed, so the note keeps its height.
        "in-data-open-end:last:border-b-transparent",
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
          <Mark kind={kind} placement="list" label={id} pastel={pastelFor(id)} active={pair.active} pinned={pair.pinned} />
        </button>
      </span>
      <div className="min-w-0">
        <ItemContext.Provider value={id}>{children}</ItemContext.Provider>
      </div>
    </li>
  );
}

// The note. Its id lets the chart mark point aria-describedby at it, so a screen reader
// hears the whole note on the mark.
export function NoteText({ children }: { children: ReactNode }) {
  const itemId = useContext(ItemContext);
  const pair = useMarkPair(itemId ?? "");
  return (
    <p id={itemId ? pair.textId : undefined} className="text-body text-ink">
      {children}
    </p>
  );
}

export function NoteMeta({ children }: { children: ReactNode }) {
  return <div className="mt-meta flex flex-wrap items-center gap-x-meta gap-y-inline">{children}</div>;
}

// The span of the chart a note covers, e.g. "Jan → Jul" or "Mid-2019".
export function NoteRange({ children }: { children: ReactNode }) {
  return <span className="text-caption text-ink-muted">{children}</span>;
}

