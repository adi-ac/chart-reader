"use client";
// Tooltip: a small label under a control, for an icon button whose name isn't otherwise visible
// (2026-12-03, Adi: the view switch's Reading and Walkthrough). The floating pill's own look:
// the surface color, a 1px edge (nav-edge), no shadow, the pill's radius, text-caption in ink.
//
//   <TooltipGroup>
//     <Tooltip label="Reading"><IconButton label="Reading" … /></Tooltip>
//     <Tooltip label="Walkthrough"><IconButton label="Walkthrough" … /></Tooltip>
//   </TooltipGroup>
//
// - Mouse and keyboard only. It opens on hover with a fine pointer that can hover (not touch,
//   and not the mouse events a tap emulates), and on keyboard focus (:focus-visible). Escape
//   hides it; so does pressing the control, or leaving it.
// - Timing (emil-interaction-details): the first one waits 450ms; once one in a TooltipGroup is
//   open, or for 300ms after it closes, the next opens at once, with no fade. It fades in over
//   150ms (ease-out) and closes at once. Reduced motion: no fade.
// - It sits under the control, centered on it, 8px down (mt-2: 4px under a FloatingPill), so it
//   never covers the control beside it, and it's shifted back inside the viewport, 8px from its
//   edge, if it would run past one.
// - It's aria-hidden: the label is the control's accessible name already (IconButton's label),
//   so a screen reader hears it once, not twice.
import { type ReactNode, createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "./cx";

const OPEN_DELAY_MS = 450;
const SKIP_MS = 300;
// After a touch, browsers send emulated mouse events; ignore hover for this long after one.
const AFTER_TOUCH_MS = 50;

type Group = {
  openId: string | null;
  setOpenId: (update: (current: string | null) => string | null) => void;
  // When the last tooltip in the group closed, for the skip window.
  lastClosed: { current: number };
};
const GroupContext = createContext<Group | null>(null);

function useGroupState(): Group {
  const [openId, setOpenId] = useState<string | null>(null);
  const lastClosed = useRef(0);
  return useMemo(() => ({ openId, setOpenId, lastClosed }), [openId]);
}

/** Tooltips that share one delay: after the first opens, the rest open at once. */
export function TooltipGroup({ children }: { children: ReactNode }) {
  const group = useGroupState();
  return <GroupContext.Provider value={group}>{children}</GroupContext.Provider>;
}

let lastTouch = 0;
if (typeof window !== "undefined") {
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") lastTouch = Date.now();
  }, true);
}

// "pill" (2026-12-03): the floating pill's look. "soft" (CANDIDATE, Adi to compare): 6px corners
// (radius-tag), no edge; in light mode the white surface over a soft shadow (shadow-tooltip-soft),
// in dark mode no shadow and a fill a step above the page (surface-soft, L 0.27). "inverted"
// (CANDIDATE, Adi to compare): Soft's corners and shadow, with the colors turned around: the ink
// as the fill and the page color as the text in light mode; in dark mode a soft light gray
// (tooltip-inverted, L 0.86) with the dark page color as text, and no shadow.
export type TooltipVariant = "pill" | "soft" | "inverted";
const LOOK: Record<TooltipVariant, string> = {
  pill: "rounded-nav bg-surface text-ink ring-1 ring-nav-edge",
  soft: "rounded-tag bg-surface-soft text-ink shadow-tooltip-soft",
  inverted: "rounded-tag bg-tooltip-inverted text-page shadow-tooltip-soft",
};

// The text: caption at weight 450 (Adi, 2026-12-03), text-caption-450. CANDIDATE (Adi to pick):
// its tracking, caption's +0.005em by default or tighter in steps of 0.005em, to -0.025em
// (text-caption-450-track-* in globals.css).
export type TooltipTracking = "0.005" | "0" | "-0.005" | "-0.01" | "-0.015" | "-0.02" | "-0.025";
const TYPE: Record<TooltipTracking, string> = {
  "0.005": "text-caption-450",
  "0": "text-caption-450-track-0",
  "-0.005": "text-caption-450-track-n005",
  "-0.01": "text-caption-450-track-n010",
  "-0.015": "text-caption-450-track-n015",
  "-0.02": "text-caption-450-track-n020",
  "-0.025": "text-caption-450-track-n025",
};

export type TooltipProps = {
  // The words, the same as the control's accessible name.
  label: string;
  // The control: one element.
  children: ReactNode;
  // Held open, for /system's examples.
  open?: boolean;
  variant?: TooltipVariant;
  tracking?: TooltipTracking;
};

export function Tooltip({ label, children, open: held, variant = "pill", tracking = "0.005" }: TooltipProps) {
  const id = useId();
  const own = useGroupState();
  const group = useContext(GroupContext) ?? own;
  const { setOpenId, lastClosed } = group;
  const open = held ?? group.openId === id;
  const [instant, setInstant] = useState(false);
  const timer = useRef(0);
  const tip = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  const show = useCallback(
    (now: boolean) => {
      window.clearTimeout(timer.current);
      setInstant(now);
      setOpenId(() => id);
    },
    [id, setOpenId],
  );
  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpenId((current) => {
      if (current !== id) return current;
      lastClosed.current = Date.now();
      return null;
    });
  }, [id, setOpenId, lastClosed]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Escape hides it, wherever focus is.
  useEffect(() => {
    if (!open || held) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, held, hide]);

  // Keep it inside the viewport, 8px from either edge.
  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) return;
    const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--spacing-2")) * 16 || 8;
    el.style.marginLeft = "";
    const r = el.getBoundingClientRect();
    const over = r.right - (window.innerWidth - margin);
    const under = margin - r.left;
    setShift(over > 0 ? -over : under > 0 ? under : 0);
  }, [open, label, tracking]);

  const hovers = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || !hovers() || Date.now() - lastTouch < AFTER_TOUCH_MS) return;
        const skip = group.openId !== null || Date.now() - lastClosed.current < SKIP_MS;
        if (skip) show(true);
        else {
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => show(false), OPEN_DELAY_MS);
        }
      }}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={(e) => {
        if (e.target instanceof Element && e.target.matches(":focus-visible")) show(group.openId !== null);
      }}
      onBlur={hide}
    >
      {children}
      <span
        ref={tip}
        aria-hidden="true"
        data-open={open || undefined}
        style={shift ? { marginLeft: shift } : undefined}
        className={cx(
          "pointer-events-none absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1",
          TYPE[tracking],
          LOOK[variant],
          open ? "visible opacity-100" : "invisible opacity-0",
          open && !instant && !held && "transition-opacity duration-150 ease-out motion-reduce:transition-none",
        )}
      >
        {label}
      </span>
    </span>
  );
}
