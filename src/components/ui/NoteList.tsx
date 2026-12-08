"use client";
// NoteList, NoteItem, NoteText, NoteMeta, NoteRange: one compound component, as separate
// named exports so server components can render them. The claims ("What it shows") or
// limits ("What it can't tell you"). Each item has
// its mark, the note's text, a meta row and the hairline under it (but the last in its list). Hovering or focusing an item activates its mark
// pair; the band behind it and both marks light up together. Clicking or tapping anywhere on it
// pins the pair, as its marker does. A limit with no chart mark
// (wholeChart) takes none of that: its striped marker is plain text. Wrap in <MarkPairs> with the
// ChartFigure so the chart mark follows.
//
//   <NoteList kind="claim" aria-labelledby="shows">
//     <NoteItem id="1" description="Show claim 1 on the chart">
//       <NoteText>In 2019 the ferry carried about 24,000 riders a day…</NoteText>
//       <NoteMeta>
//         <Tag kind="read-off-chart" />
//         <NoteRange>Mid-2019</NoteRange>
//       </NoteMeta>
//     </NoteItem>
//   </NoteList>
import { type FocusEvent, type MouseEvent, type ReactNode, createContext, useContext, useRef } from "react";
import { cx } from "./cx";
import { type MarkKind, Mark, useMarkPair } from "./Mark";
import { pastelFor } from "./pastel";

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
  children: ReactNode;
} & (
  | {
      // The marker button's label, e.g. "Show claim 1 on the chart".
      description: string;
      wholeChart?: never;
    }
  | {
      // A limit with no chart mark: it covers the whole chart (2026-11-19). Its marker is
      // striped plain text, hidden from screen readers, not a button: no tab stop, no pin, no
      // band, no pastel. The note starts with a hidden "Limit C." instead.
      wholeChart: true;
      description?: never;
    }
);

// The row and its hairline. The last note in each list has no line under it, at every
// width: transparent, not removed, so it keeps the same height as the others.
const row = "hairline relative isolate flex gap-marker py-item last:border-b-transparent";

export function NoteItem({ id, description, wholeChart, children }: NoteItemProps) {
  const kind = useContext(KindContext);
  if (!kind) throw new Error("NoteItem must be inside a NoteList");
  if (wholeChart && kind !== "limit") throw new Error("Only a limit can cover the whole chart");
  const pair = useMarkPair(id);
  // Focus anywhere in the item (its marker, or the link in its meta row) activates the pair.
  const onBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) pair.focusProps.onBlur();
  };
  // A click or tap anywhere on the note pins its pair, as one on its marker does (Adi,
  // 2026-12-08; until then only a tap did, and a mouse click on the text didn't). Not when a
  // mouse drag has just selected some of the note's text: that's copying, not pinning. The
  // marker and the meta link do their own thing.
  const pointer = useRef<string>("");
  const onClick = (e: MouseEvent<HTMLLIElement>) => {
    if ((e.target as Element).closest("button, a")) return;
    if (pointer.current !== "touch") {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && e.currentTarget.contains(selection.anchorNode)) return;
    }
    pair.togglePin();
  };
  // Nothing on the chart to connect, so nothing here responds: no hover, focus, pin or band.
  if (wholeChart)
    return (
      <li className={row}>
        <span aria-hidden="true" className="flex h-lh shrink-0 items-center text-body">
          <Mark kind="limit" placement="list" label={id} pastel={pastelFor(id)} wholeChart />
        </span>
        <div className="min-w-0">
          <span className="sr-only">Limit {id}. </span>
          <ItemContext.Provider value={id}>{children}</ItemContext.Provider>
        </div>
      </li>
    );
  return (
    <li
      // The row's band follows hover first (pair.highlighted); its marker follows the pin first
      // (pair.active), as its chart mark does (2026-12-08).
      data-active={pair.highlighted || undefined}
      onFocus={pair.focusProps.onFocus}
      onBlur={onBlur}
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={onClick}
      {...pair.hoverProps}
      className={cx(
        row,
        // A tap on the note or its marker looks exactly like a click: no tap highlight. The
        // whole note pins, so it takes the hand, as its marker does (2026-12-08).
        "cursor-pointer tap-highlight-none",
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
            "grid cursor-pointer tap-highlight-none focus-visible:outline-offset-(--focus-ring-offset-mark)",
            kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
          )}
        >
          <Mark kind={kind} placement="list" label={id} pastel={pastelFor(id)} active={pair.active} />
        </button>
      </span>
      <div className="min-w-0">
        <ItemContext.Provider value={id}>{children}</ItemContext.Provider>
      </div>
    </li>
  );
}

// The note. Its id lets the chart mark point aria-describedby at it, so a screen reader
// hears the whole note on the mark. Outside a NoteItem (the Walkthrough's one note, 2026-12-02),
// `pair` names the mark it belongs to.
export function NoteText({ children, pair: pairId }: { children: ReactNode; pair?: string }) {
  const itemId = useContext(ItemContext) ?? pairId ?? null;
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

