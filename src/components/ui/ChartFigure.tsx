"use client";
// ChartFigure and ChartMark: the chart image, up to 560px wide (max-w-chart) and filling the
// column below that, straight on the page with a small radius and no border, with marks
// positioned on it. The parts are separate named exports (not ChartFigure.Mark) so server
// components can render them.
//
// The caption is how to use the marks, not the chart's name, so it's a plain paragraph
// rather than a figcaption: a screen reader names the figure by the image's alt, not by
// "Hover or focus a mark…".
//
//   <MarkPairs>
//     <ChartFigure image={chart} alt="…" caption="Hover or focus a mark…">
//       <ChartMark id="1" kind="claim" x={0.12} y={0.37} description="Claim 1: 2019 peak" />
//       <ChartMark id="2" kind="claim" x={0.44} y={0.7} range={{ x: 0.225, y: 0.3, width: 0.55, height: 0.57 }} description="Claim 2: 2020 to 2024" />
//     </ChartFigure>
//     …note lists…
//   </MarkPairs>
import Image, { type StaticImageData } from "next/image";
import { type ReactNode, createContext, useContext } from "react";
import { cx } from "./cx";
import { type MarkKind, Mark, pastelFor, useMarkPair } from "./Mark";

const FigureContext = createContext(false);

export type ChartFigureProps = {
  image: StaticImageData;
  alt: string;
  caption?: ReactNode;
  children?: ReactNode;
};

export function ChartFigure({ image, alt, caption, children }: ChartFigureProps) {
  return (
    <figure className="mx-auto w-full max-w-chart">
      <div className="relative">
        <Image
          src={image}
          alt={alt}
          /* design-lint-allow: next/image builds its srcset from pixel widths (max-w-chart is 560px) */
          sizes="(min-width: 600px) 560px, 100vw"
          className="block h-auto w-full rounded-chart"
          priority
        />
        <FigureContext.Provider value>{children}</FigureContext.Provider>
      </div>
      {caption ? <p className="mt-3 text-caption text-ink-muted">{caption}</p> : null}
    </figure>
  );
}

// A span of the chart, as fractions of the image (0–1, from the top-left), like the reading
// contract's Region.
export type ChartRange = { x: number; y: number; width: number; height: number };

export type ChartMarkProps = {
  // The pair's id: "1"–"9" for claims, "A"–"E" for limits. Its list marker uses the same id.
  id: string;
  kind: MarkKind;
  // Position on the image, as a fraction of its width and height (0–1).
  x: number;
  y: number;
  // What a screen reader hears, e.g. "Claim 1: 2019, about 24,000 riders a day". The note's
  // full text follows as the mark's description (aria-describedby), from its NoteText.
  description: string;
  // The range variant: the span the note covers, outlined on the chart behind the mark. A
  // dashed edge in the mark's resting edge color, turning #181818 when the pair is active,
  // with a 1px white line either side so it reads over bars and white alike. Decorative:
  // the mark and its description carry the meaning.
  range?: ChartRange;
};

export function ChartMark({ id, kind, x, y, description, range }: ChartMarkProps) {
  if (!useContext(FigureContext)) throw new Error("ChartMark must be inside a ChartFigure");
  const pair = useMarkPair(id);
  const faded = pair.connecting && !pair.active;
  return (
    <>
      {range ? (
        <span
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute border border-dashed ring-1 ring-mark inset-ring-1 inset-ring-mark",
            "transition duration-150 ease-out motion-reduce:transition-none",
            pair.active ? "border-mark-edge-active" : "border-mark-edge",
            faded && "opacity-35",
          )}
          style={{
            left: `${range.x * 100}%`,
            top: `${range.y * 100}%`,
            width: `${range.width * 100}%`,
            height: `${range.height * 100}%`,
          }}
        />
      ) : null}
      <button
        type="button"
        aria-label={description}
        aria-describedby={pair.textId}
        aria-pressed={pair.pinned}
        onClick={pair.togglePin}
        {...pair.hoverProps}
        {...pair.focusProps}
        // The focus ring sits further out on the chart, with the gap filled white, so it
        // reads over blue bars and clears the grown active mark. On a touch screen an
        // invisible 44px circle (size-hit) around the 26px mark takes the tap; marks are
        // placed at least 44px apart at 320px, so these never overlap (docs/design/reading.md).
        className={cx(
          "absolute grid -translate-x-1/2 -translate-y-1/2 cursor-pointer",
          "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-hit pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:rounded-mark",
          kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
          "focus-visible:outline-offset-(--focus-ring-offset-chart-mark) focus-visible:ring-(length:--focus-ring-offset-chart-mark) focus-visible:ring-mark",
          "transition-opacity duration-150 ease-out motion-reduce:transition-none",
          faded && "opacity-35",
        )}
        style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      >
        <Mark kind={kind} placement="chart" label={id} pastel={pastelFor(id)} active={pair.active} pinned={pair.pinned} />
      </button>
    </>
  );
}

