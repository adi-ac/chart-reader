"use client";
// PROTOTYPE (2026-11-23): /proto/questions, the handoff loader: "Loading Segments" by
// drachdesigns (codepen.io/drachdesigns/pen/AqemGB, MIT, as CodePen's public pens are),
// rebuilt from the pen's own numbers with only its colors and words changed (Adi, 2026-11-23).
// - An SVG, viewBox 0 0 311 120, 96px tall (6rem; not a spacing step), width auto (~249px).
// - Four tracks, 74.6161228 × 119 at y 0, x 0, 78.7946257, 157.589251, 236.383877, in
//   secondary (the pen's #FAFAFA). Four bars on the same x and width, 100% tall, in
//   on-secondary (the pen's blue, orange, green and red), each animating y with SMIL: 1.5s,
//   values Y; 0; Y; Y; Y, keyTimes 0; .25; .5; .75; 1, keySplines .75 .06 .38 .99 on each,
//   begins 0, 0.1, 0.2 and 0.3s, resting Y 74.618705, 37, 57.3021583, 97.3093525.
// - Words: text-ui in ink-muted, centered, with the pen's ellipsis (questions.css). In a
//   role="status", filled a frame after it mounts, so a screen reader hears them.
// - Reduced motion: SMIL ignores the media query, so the animations are paused at time 0
//   (each bar at its resting y) and the ellipsis holds still (questions.css).
// Delete src/app/proto with the prototype.
import { type Ref, useEffect, useRef, useState } from "react";

const X = [0, 78.7946257, 157.589251, 236.383877];
const W = 74.6161228;
const BARS = [
  { begin: "0s", y: 74.618705 },
  { begin: "0.1s", y: 37 },
  { begin: "0.2s", y: 57.3021583 },
  { begin: "0.3s", y: 97.3093525 },
];
const SPLINE = ".75 .06 .38 .99";

export function Loader({ words, loaderRef }: { words: string; loaderRef?: Ref<HTMLDivElement> }) {
  const [said, setSaid] = useState("");
  const svg = useRef<SVGSVGElement>(null);

  // The SVG's own clock starts now, so the bars begin as the loader appears; under reduced
  // motion it stays at 0, every bar at rest.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      el.setCurrentTime(0);
      if (mq.matches) el.pauseAnimations();
      else el.unpauseAnimations();
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setSaid(words));
    return () => cancelAnimationFrame(raf);
  }, [words]);

  return (
    <div ref={loaderRef} tabIndex={-1} className="proto-question-heading flex flex-col items-center gap-4">
      <svg ref={svg} aria-hidden="true" viewBox="0 0 311 120" className="proto-loader-svg">
        {X.map((x, i) => (
          <rect key={`t${i}`} x={x} y={0} width={W} height={119} className="fill-secondary" />
        ))}
        {X.map((x, i) => (
          <rect key={`b${i}`} x={x} y={BARS[i].y} width={W} height="100%" className="fill-on-secondary">
            <animate
              attributeName="y"
              dur="1.5s"
              begin={BARS[i].begin}
              values={`${BARS[i].y}; 0; ${BARS[i].y}; ${BARS[i].y}; ${BARS[i].y}`}
              keyTimes="0; 0.25; 0.5; 0.75; 1"
              calcMode="spline"
              keySplines={`${SPLINE}; ${SPLINE}; ${SPLINE}; ${SPLINE}`}
              repeatCount="indefinite"
            />
          </rect>
        ))}
      </svg>
      <p role="status" className="proto-loader-words min-h-lh text-center text-ui text-ink-muted">
        {said}
      </p>
    </div>
  );
}
