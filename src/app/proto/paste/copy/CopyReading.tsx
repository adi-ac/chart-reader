"use client";
// PROTOTYPE (2026-11-27): the reading's Copy button, wired (gaps.md, items 12, 14 and 15). It
// renders the image (render.ts), copies it as a PNG, and confirms in its own label for a moment,
// with no toast: "Copying…" while it renders, then "Copied", or "Downloaded as PNG" where the
// browser can't put an image on the clipboard (no ClipboardItem, or the write is refused), then
// back. Button stays as it is: only primary has `loading` (gaps.md, item 15), so the busy state
// is the label and aria-busy, and a press while busy does nothing. A visually hidden status says
// what happened, in words a screen reader can act on. Delete src/app/proto with the prototype.
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import type { Rendered } from "./render";

type State = "idle" | "busy" | "copied" | "downloaded" | "failed";

const LABEL: Record<State, string> = {
  idle: "Copy reading as image",
  busy: "Copying…",
  copied: "Copied",
  downloaded: "Downloaded as PNG",
  failed: "Couldn’t copy",
};

// What a screen reader hears when it lands (the status region below).
const SAID: Record<State, string> = {
  idle: "",
  busy: "",
  copied: "Reading copied as an image. Paste it into Slack, an email or a deck.",
  downloaded: "This browser can’t copy images, so the reading was downloaded as a PNG.",
  failed: "The image couldn’t be made. Try again.",
};

// How long the confirmation holds before the label comes back: long enough to read two words,
// short enough that the button is ready for a second copy.
const HOLD_MS = 2000;

export const canCopyImage = () =>
  typeof window !== "undefined" &&
  typeof ClipboardItem !== "undefined" &&
  typeof navigator.clipboard?.write === "function" &&
  (typeof ClipboardItem.supports !== "function" || ClipboardItem.supports("image/png"));

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function CopyReading({ render, fileName }: { render: () => Promise<Rendered>; fileName: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const settle = (next: State) => {
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), HOLD_MS);
  };

  const copy = async () => {
    if (state === "busy") return;
    window.clearTimeout(timer.current);
    setState("busy");
    // The render starts at once, inside the press, so Safari still counts the clipboard write
    // as the person's (ClipboardItem takes the promise).
    const rendered = render();
    if (canCopyImage()) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": rendered.then((r) => r.blob) })]);
        settle("copied");
        return;
      } catch {
        // Refused or unsupported: download instead, unless the image itself failed.
      }
    }
    try {
      download((await rendered).blob, fileName);
      settle("downloaded");
    } catch {
      settle("failed");
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size="action"
        width="full-on-phone"
        aria-busy={state === "busy" || undefined}
        onClick={copy}
        data-copy-state={state}
      >
        {/* Every label in one cell, the others invisible, so the button keeps the longest's
            width and nothing beside it moves when the words change. Invisible text isn't read. */}
        <span className="grid">
          {(Object.keys(LABEL) as State[]).map((s) => (
            <span key={s} className={cx("col-start-1 row-start-1", s !== state && "invisible")}>
              {LABEL[s]}
            </span>
          ))}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {SAID[state]}
      </span>
    </>
  );
}
