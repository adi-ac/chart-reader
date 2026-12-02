"use client";
// Loader: four bars rising in turn over their tracks, with a line of words under them, while
// the chart is read and while the reading is put together (2026-11-23, docs/decisions/reading.md,
// "The handoff"; 2026-11-26, "The read's progress").
//
//   <Loader>Putting your reading together</Loader>
//   <Loader>{step}</Loader>       the read's steps: new words fade in as each step starts
//
// The animation is "Loading Segments" by drachdesigns (codepen.io/drachdesigns/pen/AqemGB,
// MIT, as CodePen's public pens are), kept to the pen's own numbers; only its colors and words
// are ChartReader's:
// - An SVG, viewBox 0 0 311 120, h-loader tall (96px), its width from the viewBox (~249px).
// - Four tracks, 74.6161228 × 119 at y 0, x 0, 78.7946257, 157.589251 and 236.383877, in
//   primary, the primary button's fill (the pen's #FAFAFA). Four bars on the same x and width,
//   100% tall, in on-primary, its label color (the pen's blue, orange, green and red), each animating y with SMIL: 1.5s,
//   values Y; 0; Y; Y; Y, keyTimes 0; .25; .5; .75; 1, keySplines .75 .06 .38 .99 on each,
//   begins 0, 0.1, 0.2 and 0.3s, resting Y 74.618705, 37, 57.3021583 and 97.3093525. Each bar
//   shoots to the top and back in the first half of its cycle, then rests; the offsets ripple.
//   One full loop, the last bar included, is LOADER_LOOP_MS + LOADER_STAGGER_MS.
// - The words: text-note in ink-muted (Adi, 2026-11-29: was text-ui), centered, with no ellipsis (the pen's animated one was
//   dropped on 2026-11-23, the static "…" on 2026-11-26: the bars already say it's working). In a role="status", filled a frame after it mounts, so a screen reader
//   announces them. They fade in as they appear and again each time they change
//   (animate-fade-in, keyed on the words when they're a string): the read's progress line's
//   text animation, kept when the line was dropped (2026-11-26).
// - Reduced motion: SMIL ignores the media query, so the SVG's clock is paused at 0 and every
//   bar holds at its resting height. The words appear without the fade.
// - CANDIDATE (2026-12-02, Adi to pick on /proto/paste, "Status transition"): how one step's
//   words give way to the next. "fade", today's and the default: the new words fade in (300ms,
//   ease-fade) and the old ones go at once. The four others keep the old words, aria-hidden, in
//   the same grid cell until they've left, so the line keeps its place and height and nothing
//   under it moves; their timings are tokens in globals.css ("The Loader's status transitions"):
//   - "blur": the old words fade out blurring, the new fade in from a blur to sharp, together.
//   - "rise": the old words rise and fade out, the new rise from below and fade in, a beat
//     later, clipped to the line's box.
//   - "letters": the old words fade out, then the new words' letters fade in and rise, one after
//     another.
//   - "through": the old words fade out, then the new fade in, slower and gentler.
//   The live region holds only the current words, whole (letters are aria-hidden beside an
//   sr-only copy), so a screen reader hears one announcement per change, never a letter.
//   Reduced motion: all four are the same plain 150ms crossfade.
// The SVG's clock starts when the Loader mounts, so the bars begin as it appears.
import { type CSSProperties, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { cx } from "./cx";

export type StatusTransition = "fade" | "blur" | "rise" | "letters" | "through";

export type LoaderProps = {
  // The words under the bars: what's happening, e.g. "Putting your reading together".
  children: ReactNode;
  // Lands on the Loader's root, which can take focus (tabindex -1, no ring), so focus has
  // somewhere to be while the page between two screens shows only this.
  ref?: Ref<HTMLDivElement>;
  // CANDIDATE: how changed words come in (above). Left out, "fade", today's.
  transition?: StatusTransition;
};

// One cycle, and when the last bar starts: two loops end at 2 × 1500 + 300 = 3300ms.
export const LOADER_LOOP_MS = 1500;
export const LOADER_STAGGER_MS = 300;

const X = [0, 78.7946257, 157.589251, 236.383877];
const W = 74.6161228;
const BARS = [
  { begin: "0s", y: 74.618705 },
  { begin: "0.1s", y: 37 },
  { begin: "0.2s", y: 57.3021583 },
  { begin: "0.3s", y: 97.3093525 },
];
const SPLINE = ".75 .06 .38 .99";

export function Loader({ children, ref, transition = "fade" }: LoaderProps) {
  const svg = useRef<SVGSVGElement>(null);
  const [said, setSaid] = useState(false);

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
    const raf = requestAnimationFrame(() => setSaid(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={ref} tabIndex={-1} className="focus-target flex flex-col items-center gap-4">
      <svg ref={svg} aria-hidden="true" viewBox="0 0 311 120" className="block h-loader w-auto">
        {X.map((x, i) => (
          <rect key={`track-${i}`} x={x} y={0} width={W} height={119} className="fill-primary" />
        ))}
        {X.map((x, i) => (
          <rect key={`bar-${i}`} x={x} y={BARS[i].y} width={W} height="100%" className="fill-on-primary">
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
      {transition === "fade" || typeof children !== "string" ? (
        <p role="status" className="min-h-lh text-center text-note text-ink-muted">
          {said ? (
            <span key={typeof children === "string" ? children : undefined} className="animate-fade-in motion-reduce:animate-none">
              {children}
            </span>
          ) : null}
        </p>
      ) : (
        <StatusSwap words={children} transition={transition} said={said} />
      )}
    </div>
  );
}

// The words that are leaving, and the ones coming in (after: whether they wait for the old to go).
type Leaving = { text: string; n: number };
type Coming = { text: string; after: boolean };

function StatusSwap({ words, transition, said }: { words: string; transition: Exclude<StatusTransition, "fade">; said: boolean }) {
  const [coming, setComing] = useState<Coming>({ text: words, after: false });
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  if (words !== coming.text) {
    setLeaving({ text: coming.text, n: (leaving?.n ?? 0) + 1 });
    setComing({ text: words, after: true });
  }
  const line = "min-h-lh text-center text-note text-ink-muted";
  return (
    <div className="status-swap" data-status={transition}>
      {leaving ? (
        <p key={leaving.n} aria-hidden="true" className={cx(line, "status-out")} onAnimationEnd={(e) => e.target === e.currentTarget && setLeaving(null)}>
          {leaving.text}
        </p>
      ) : null}
      <p role="status" className={line}>
        {said ? (
          <span key={coming.text} className="status-in" data-after={coming.after ? "" : undefined}>
            {transition === "letters" ? (
              <>
                <span className="sr-only">{coming.text}</span>
                <span aria-hidden="true">
                  {[...coming.text].map((ch, i) =>
                    ch === " " ? (
                      " "
                    ) : (
                      <span key={i} className="status-letter" style={{ "--i": i } as CSSProperties}>
                        {ch}
                      </span>
                    ),
                  )}
                </span>
              </>
            ) : (
              coming.text
            )}
          </span>
        ) : null}
      </p>
    </div>
  );
}
