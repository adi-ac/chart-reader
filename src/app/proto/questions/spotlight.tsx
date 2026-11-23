"use client";
// PROTOTYPE (2026-11-22): /proto/questions. The Stage spotlight and choices from
// /proto/spotlight (Stage.tsx and shared.tsx there), copied so this route stands alone.
// Delete src/app/proto with the prototype.
//
// - useSpot: the chart's measured size and the spotlight's region, gliding between questions
//   over 320ms, ease-in-out; instant under reduced motion.
// - Cutout: the rest of the chart washes 60% toward white around the region, which stays
//   clear inside a sky ring 6px out (a white line either side, so it reads over blue bars).
// - Choices: best guess first, then Skip. Tab and the arrow keys move through the choices and
//   Skip, Enter picks, Escape skips. Each answer says whether it came from the keyboard, so
//   the page can decide where focus goes next (Questions.tsx).
import { type KeyboardEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import type { Question, Region } from "@/lib/reading/contract";

// ── Motion ──────────────────────────────────────────────────────────────────

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const GLIDE_MS = 320;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Scrolls the least distance that brings [top, bottom] (viewport px) into view. */
export function revealBand(top: number, bottom: number, reduced: boolean) {
  const margin = 16;
  let dy = 0;
  if (bottom > window.innerHeight - margin) dy = bottom - (window.innerHeight - margin);
  if (top - dy < margin) dy = top - margin;
  if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: reduced ? "auto" : "smooth" });
}

// ── Geometry ────────────────────────────────────────────────────────────────

type Size = { w: number; h: number };
type Rect = { x: number; y: number; w: number; h: number };

export function useSpot(target: Region | null) {
  const [size, setSize] = useState<Size | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const measure = useCallback((el: SVGSVGElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.current.observe(el);
  }, []);

  const reduced = useReducedMotion();
  const [region, setRegion] = useState<Region | null>(target);
  const current = useRef<Region | null>(target);
  const key = target ? `${target.x},${target.y},${target.width},${target.height}` : "none";

  useEffect(() => {
    const from = current.current;
    if (!target || !from || reduced) {
      current.current = target;
      setRegion(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS);
      const e = easeInOutCubic(t);
      const r = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        width: from.width + (target.width - from.width) * e,
        height: from.height + (target.height - from.height) * e,
      };
      current.current = r;
      setRegion(r);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Interrupted by a fast second answer: the next glide starts from where this one got to.
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);

  const rect: Rect | null =
    size && region ? { x: region.x * size.w, y: region.y * size.h, w: region.width * size.w, h: region.height * size.h } : null;
  return { measure, size, rect };
}

function roundedRectPath({ x, y, w, h }: Rect, rad: number) {
  const r = Math.min(rad, w / 2, h / 2);
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
}

/** The spotlight, drawn over the chart image. */
export function Cutout({
  rect,
  size,
  measure,
  lifted = false,
}: {
  rect: Rect | null;
  size: Size | null;
  measure: (el: SVGSVGElement | null) => void;
  /** The handoff: the wash and the ring fade off the chart (questions.css, .proto-wash). */
  lifted?: boolean;
}) {
  const p = 6;
  const ring = rect ? roundedRectPath({ x: rect.x - p, y: rect.y - p, w: rect.w + 2 * p, h: rect.h + 2 * p }, 8) : null;
  return (
    <svg
      ref={measure}
      aria-hidden="true"
      // Clipped to the chart's 8px corners, so the wash doesn't square them off on the page.
      className="proto-wash-clip pointer-events-none absolute inset-0 size-full"
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
    >
      {ring && size ? (
        <g className="proto-wash" data-lifted={lifted || undefined}>
          <path d={`M0,0 H${size.w} V${size.h} H0 Z ${ring}`} fillRule="evenodd" className="fill-mark opacity-60" />
          <path d={ring} className="fill-none stroke-mark stroke-6" />
          <path d={ring} className="proto-spot-stroke fill-none stroke-2" />
        </g>
      ) : null}
    </svg>
  );
}

// ── Choices ─────────────────────────────────────────────────────────────────

export const bestGuess = (q: Question) => q.choices.find((c) => c.id === q.bestGuessChoiceId)!;

/**
 * The choices. Each reports whether it came from the keyboard: a click from Enter or Space
 * has detail 0, a mouse click or a tap 1 or more; Escape is always the keyboard. The page
 * moves focus when the next question opens.
 */
export function Choices({
  question,
  onPick,
  onSkip,
}: {
  question: Question;
  onPick: (id: string, viaKeyboard: boolean) => void;
  onSkip: (viaKeyboard: boolean) => void;
}) {
  const group = useRef<HTMLDivElement>(null);
  const ordered = [bestGuess(question), ...question.choices.filter((c) => c.id !== question.bestGuessChoiceId)];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onSkip(true);
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...(group.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
  };

  // Stacked full width on phones (48px tall); a row from 640px (38px, for a mouse).
  return (
    <div
      ref={group}
      role="group"
      aria-label="Choices"
      onKeyDown={onKeyDown}
      className="flex flex-col gap-inline sm:flex-row sm:flex-wrap sm:items-center"
    >
      {ordered.map((c) => (
        <Button key={c.id} data-choice variant="secondary" size="action" width="full-on-phone" onClick={(e) => onPick(c.id, e.detail === 0)}>
          {c.label}
        </Button>
      ))}
      <Button variant="text" size="action" width="full-on-phone" aria-keyshortcuts="Escape" onClick={(e) => onSkip(e.detail === 0)}>
        Skip
      </Button>
    </div>
  );
}
