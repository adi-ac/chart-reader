"use client";
// PROTOTYPE (2026-11-23): /proto/questions, the handoff loader, after Adi's reference
// ("Loading Segments", codepen.io/drachdesigns/full/AqemGB), rebuilt from the description, not
// its code: four bars side by side, each in its own track, rising and falling to different
// heights in a loop, with a line of words under them.
// - Tracks: 16 × 48px (spacing 4 × 12), 6px apart (spacing 1.5), radius-link (4px), in
//   secondary (the "Copy reading as image" fill). Bars: on-secondary (its label), the track's
//   size and radius, slid up and down inside it (transform only) on --h-loop.
// - Words: text-ui (14px, 360) in ink-muted, 16px (spacing 4) under the bars.
// - Reduced motion: the bars hold still at mixed heights (30, 75, 50, 90%); the words stay.
// - role="status": its words are set a frame after it mounts, so a screen reader hears them.
// Delete src/app/proto with the prototype.
import { type Ref, useEffect, useState } from "react";

export function Loader({ words, loaderRef }: { words: string; loaderRef?: Ref<HTMLDivElement> }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const raf = requestAnimationFrame(() => setSaid(words));
    return () => cancelAnimationFrame(raf);
  }, [words]);
  return (
    <div ref={loaderRef} tabIndex={-1} className="proto-question-heading flex flex-col items-center gap-4">
      <div aria-hidden="true" className="flex items-end gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="relative h-12 w-4 overflow-hidden rounded-link bg-secondary">
            <span data-bar={i} className="proto-loader-bar absolute inset-0 rounded-link bg-on-secondary" />
          </span>
        ))}
      </div>
      <p role="status" className="min-h-lh text-ui text-ink-muted">
        {said}
      </p>
    </div>
  );
}
