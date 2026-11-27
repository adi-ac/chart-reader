"use client";
// PROTOTYPE (2026-11-27): the reading's "Download reading as image" button (decisions/reading.md,
// "Copy reading as image", later the same day). It renders the image (render.ts) and saves it as
// a PNG. The feedback is the system's own, so the button's label never changes:
// - where the browser has showSaveFilePicker (Chrome and Edge on desktop), its native Save
//   dialog opens with the name filled in; cancelling it does nothing;
// - everywhere else, a plain download (<a download>): most browsers save it to Downloads and
//   show their own download indicator; iPhone Safari shows it to preview or share.
// A press while the image renders is ignored. A visually hidden status tells a screen reader the
// result, which neither path says once the file is written. Delete src/app/proto with the
// prototype.
import { useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { Rendered } from "./render";

const SAVED = "Reading saved as an image.";
const FAILED = "The image couldn’t be saved. Try again.";

type SavePicker = (options: {
  suggestedName: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<{ createWritable: () => Promise<{ write: (b: Blob) => Promise<void>; close: () => Promise<void> }> }>;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Long enough for the browser to start the download, or for iOS to open its preview.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function DownloadReading({ render, fileName }: { render: () => Promise<Rendered>; fileName: string }) {
  const busy = useRef(false);
  const [said, setSaid] = useState("");
  // Cleared first, so the same words are heard again on a second save.
  const say = (words: string) => {
    setSaid("");
    window.setTimeout(() => setSaid(words), 50);
  };

  const save = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const picker = (window as unknown as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
      if (picker) {
        // The dialog opens first, inside the press (it needs the person's gesture); the image
        // renders while it's open or once a place is picked.
        const rendered = render();
        let handle: Awaited<ReturnType<SavePicker>> | null = null;
        try {
          handle = await picker({ suggestedName: fileName, types: [{ description: "PNG image", accept: { "image/png": [".png"] } }] });
        } catch (e) {
          // Cancelled: nothing happens. Refused (a cross-origin frame, a policy): download instead.
          if ((e as DOMException).name === "AbortError") return;
        }
        const { blob } = await rendered;
        if (handle) {
          const file = await handle.createWritable();
          await file.write(blob);
          await file.close();
        } else download(blob, fileName);
      } else download((await render()).blob, fileName);
      say(SAVED);
    } catch {
      say(FAILED);
    } finally {
      busy.current = false;
    }
  };

  return (
    <>
      <Button variant="secondary" size="action" width="full-on-phone" onClick={save} data-download-reading>
        Download reading as image
      </Button>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
