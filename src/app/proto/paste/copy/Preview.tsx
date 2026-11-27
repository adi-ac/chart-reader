"use client";
// PROTOTYPE (2026-11-27): the panel's "Image preview" (Harness.tsx): the PNG Copy would make,
// shown under the reading at its CSS size (half its pixels), redrawn when the direction or the
// theme changes, so Adi can compare the directions without pasting. Harness chrome, not part of
// the design. Delete src/app/proto with the prototype.
import { useEffect, useState } from "react";
import { Overline } from "@/components/ui";
import { type Rendered, SCALE } from "./render";

const NAME = { card: "Full reading", slide: "Slide 16:9", glance: "Thread square" } as const;

export function Preview({ render, layout, deps }: { render: () => Promise<Rendered>; layout: keyof typeof NAME; deps: string }) {
  const [shot, setShot] = useState<{ url: string; width: number; height: number; notes: string; key: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    let url: string | null = null;
    render()
      .then((r) => {
        if (!live) return;
        url = URL.createObjectURL(r.blob);
        const notes = `${r.content.claims.length} claim${r.content.claims.length === 1 ? "" : "s"}, ${r.content.limits.length} key limit${r.content.limits.length === 1 ? "" : "s"}, ${r.content.confirmed.length} confirmed answer${r.content.confirmed.length === 1 ? "" : "s"}`;
        setShot({ url, width: r.width, height: r.height, notes, key: deps });
        setError(null);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // render changes every render; deps names what the image depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deps]);

  return (
    <section aria-labelledby="image-preview" className="mx-auto flex w-full max-w-page flex-col gap-3 px-gutter pb-section" data-image-preview>
      <Overline as="h2" id="image-preview">
        Image preview
      </Overline>
      {error ? <p className="text-caption text-error">{error}</p> : null}
      {shot ? (
        <>
          <p className="text-caption text-ink-muted">
            {NAME[layout]}: {shot.width} × {shot.height} pixels at {SCALE}×, shown at half size. {shot.notes}.
          </p>
          {/* Its own size, never wider than the column. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shot.url}
            alt="The image Copy reading as image makes"
            width={shot.width / SCALE}
            height={shot.height / SCALE}
            className="block h-auto max-w-full self-start"
            data-preview-size={`${shot.width}x${shot.height}`}
          />
        </>
      ) : null}
    </section>
  );
}
