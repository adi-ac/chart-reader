"use client";
// PROTOTYPE (2026-11-17): the /components review panel. Floating pills at the bottom-right,
// one preset pill and one slider pill per line-height control (body, lede). Each value goes
// into the URL (?body=, ?lede=) so a combination can be shared; the inline script applies
// them before paint. Delete with ./options.ts.
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { Button, FloatingPill } from "@/components/ui";
import { CONTROLS, type LineHeightControl, MAX, MIN, STEP } from "./options";

function setParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  window.history.replaceState(window.history.state, "", url);
}

// The current value clears the override, so the real token shows.
function apply(c: LineHeightControl, v: number) {
  const root = document.documentElement;
  if (v === c.current) {
    root.style.removeProperty(c.cssVar);
    root.removeAttribute(c.flag);
  } else {
    root.style.setProperty(c.cssVar, String(v));
    root.setAttribute(c.flag, "");
  }
}

function read(c: LineHeightControl) {
  const v = parseFloat(document.documentElement.style.getPropertyValue(c.cssVar));
  return v >= MIN && v <= MAX ? v : c.current;
}

function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  return () => o.disconnect();
}

const fmt = (n: number) => n.toFixed(2);

function Control({ c, value, extra }: { c: LineHeightControl; value: number; extra?: ReactNode }) {
  const choose = (v: number) => {
    const rounded = Math.round(v * 100) / 100;
    apply(c, rounded);
    setParam(c.param, rounded === c.current ? null : String(rounded));
  };
  const id = `review-${c.id}`;
  // One row per control: presets (and any extra pill), then the slider; on a phone the
  // slider wraps to its own line.
  return (
    <div className="flex w-full flex-wrap items-center justify-end gap-2 *:pointer-events-auto">
      <FloatingPill layout="group" role="group" aria-label={`${c.label} line height presets`}>
        {c.presets.map((v) =>
          v === value ? (
            <Button key={v} variant="secondary" aria-pressed onClick={() => choose(v)}>
              {fmt(v)}
            </Button>
          ) : (
            <Button key={v} variant="text" aria-pressed={false} onClick={() => choose(v)}>
              {fmt(v)}
            </Button>
          ),
        )}
      </FloatingPill>
      {extra}
      <FloatingPill layout="bar" aria-label={`${c.label} line height`}>
        {/* The gap between lines: line height minus type size. */}
        <output htmlFor={id} className="shrink-0 text-ui text-ink nums-tabular">
          {c.label} {fmt(value)} · gap {(c.size * (value - 1)).toFixed(1)}px
        </output>
        <input
          id={id}
          type="range"
          aria-label={`${c.label} line height`}
          min={MIN}
          max={MAX}
          step={STEP}
          value={value}
          onChange={(e) => choose(parseFloat(e.target.value))}
          className="h-control min-w-0 flex-1 accent-primary"
        />
      </FloatingPill>
    </div>
  );
}

export function ReviewPanel() {
  const body = useSyncExternalStore(subscribe, () => read(CONTROLS[0]), () => CONTROLS[0].current);
  const lede = useSyncExternalStore(subscribe, () => read(CONTROLS[1]), () => CONTROLS[1].current);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Apply from the URL again (the inline script doesn't run on client navigation, and a
    // remount follows the cleanup below); leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    for (const c of CONTROLS) {
      const v = parseFloat(q.get(c.param) ?? "");
      if (v >= MIN && v <= MAX) apply(c, v);
    }
    return () => CONTROLS.forEach((c) => apply(c, c.current));
  }, []);

  async function copy() {
    const text = `body line-height: ${fmt(body)} · lede line-height: ${fmt(lede)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy the review config", text);
    }
  }

  return (
    <div
      aria-label="Review panel"
      role="region"
      className="pointer-events-none fixed inset-x-gutter bottom-gutter z-10 flex flex-col items-end gap-2"
    >
      <Control c={CONTROLS[0]} value={body} />
      <Control
        c={CONTROLS[1]}
        value={lede}
        extra={
          <FloatingPill layout="group">
            <Button variant="text" onClick={copy}>
              {copied ? "Copied" : "Copy values"}
            </Button>
          </FloatingPill>
        }
      />
    </div>
  );
}
