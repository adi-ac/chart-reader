"use client";
// PROTOTYPE (2026-11-19): how a limit with no chart mark ("Whole chart") behaves in the list.
// page.tsx renders every limit whose mark is null through this instead of NoteItem. The
// version comes from data-offchart on <html> (the picker sets it; an inline script sets it
// before paint), read through useSyncExternalStore.
//
//   1 "Band"     Still a button, focusable and pinnable, labelled as today. The marker never
//                takes a pastel or the dark edge; only the band behind the note shows hover,
//                focus and the pin.
//   2 "Inert"    Not interactive. The marker is a plain, aria-hidden span: no tab stop, no
//                pin, no hover, no band. The note says "Limit C" to screen readers instead.
//   3 "Striped"  As Inert, plus faint 45° stripes inside the marker (offchart.css), at the
//                opacity the second pill picks.
//
// Its markup copies NoteItem's (src/components/ui/NoteList.tsx) where they share it.
// Delete with the rest of src/app/proto/offchart.
import { type FocusEvent, type MouseEvent, type ReactNode, useRef, useSyncExternalStore } from "react";
import { Mark, pastelFor, useMarkPair } from "@/components/ui";
import { cx } from "@/components/ui/cx";

export const OFFCHART_ATTR = "data-offchart";

function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: [OFFCHART_ATTR] });
  return () => o.disconnect();
}

function useVersion() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute(OFFCHART_ATTR) ?? "1",
    () => "1",
  );
}

type Props = { id: string; description: string; children: ReactNode };

// The row and its hairline, as NoteItem draws them.
const row = "hairline relative isolate flex gap-marker py-item last:border-b-transparent";
// The band, as NoteItem draws it.
const band = cx(
  "before:absolute before:-inset-x-highlight before:inset-y-1 before:-z-10 before:rounded-highlight before:bg-highlight before:opacity-0",
  "before:transition-opacity before:duration-150 before:ease-out motion-reduce:before:transition-none data-active:before:opacity-100",
);

export function OffChartItem(props: Props) {
  return useVersion() === "1" ? <BandItem {...props} /> : <InertItem {...props} />;
}

// 1: NoteItem's behavior, with a marker that stays at rest.
function BandItem({ id, description, children }: Props) {
  const pair = useMarkPair(id);
  const onBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) pair.focusProps.onBlur();
  };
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
      className={cx(row, band)}
    >
      <span className="flex h-lh shrink-0 items-center text-body">
        <button
          type="button"
          aria-label={description}
          aria-pressed={pair.pinned}
          onClick={pair.togglePin}
          className="grid cursor-pointer rounded-mark-limit focus-visible:outline-offset-(--focus-ring-offset-mark)"
        >
          {/* Never active: no pastel, no dark edge, no 2px pinned edge. */}
          <Mark kind="limit" placement="list" label={id} pastel={pastelFor(id)} />
        </button>
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

// 2 and 3: nothing to press. The marker is decoration; the letter reaches screen readers
// as text at the start of the note.
function InertItem({ id, children }: Props) {
  return (
    <li className={row}>
      <span className="flex h-lh shrink-0 items-center text-body" aria-hidden="true">
        <Mark kind="limit" placement="list" label={id} pastel={pastelFor(id)} data-offchart-marker="" />
      </span>
      <div className="min-w-0">
        <span className="sr-only">Limit {id}. </span>
        {children}
      </div>
    </li>
  );
}
