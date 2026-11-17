"use client";
// ChartFigure and ChartMark: the chart image at its fixed size (560px, the chart width token), straight on
// the page with a small radius and no border, with marks positioned on it. The parts are
// separate named exports (not ChartFigure.Mark) so server components can render them.
//
//   <MarkPairs>
//     <ChartFigure image={chart} alt="…" caption="Hover, focus or tap a mark…">
//       <ChartMark id="1" kind="claim" x={0.12} y={0.37} description="Claim 1: 2019 peak" />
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
      {caption ? <figcaption className="mt-3 text-caption text-ink-muted">{caption}</figcaption> : null}
    </figure>
  );
}

export type ChartMarkProps = {
  // The pair's id: "1"–"9" for claims, "A"–"E" for limits. Its list marker uses the same id.
  id: string;
  kind: MarkKind;
  // Position on the image, as a fraction of its width and height (0–1).
  x: number;
  y: number;
  // What a screen reader hears, e.g. "Claim 1: 2019, about 24,000 riders a day".
  description: string;
};

export function ChartMark({ id, kind, x, y, description }: ChartMarkProps) {
  if (!useContext(FigureContext)) throw new Error("ChartMark must be inside a ChartFigure");
  const pair = useMarkPair(id);
  return (
    <button
      type="button"
      aria-label={description}
      aria-pressed={pair.pinned}
      onClick={pair.togglePin}
      {...pair.hoverProps}
      {...pair.focusProps}
      // The focus ring sits further out on the chart, with the gap filled white, so it
      // reads over blue bars and clears the grown active mark.
      className={cx(
        "absolute grid -translate-x-1/2 -translate-y-1/2 cursor-pointer",
        kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
        "focus-visible:outline-offset-(--focus-ring-offset-chart-mark) focus-visible:ring-(length:--focus-ring-offset-chart-mark) focus-visible:ring-mark",
        "transition-opacity duration-150 ease-out motion-reduce:transition-none",
        pair.connecting && !pair.active && "opacity-35",
      )}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      <Mark kind={kind} placement="chart" label={id} pastel={pastelFor(id)} active={pair.active} />
    </button>
  );
}

