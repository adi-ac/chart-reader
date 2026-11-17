"use client";
// PROTOTYPE (2026-11-17): the /components review panel. Floating pills at the bottom-right:
// the dark-mode selected-fill option, the headline line-height presets, and a slider with
// the live value. Each choice goes into the URL (?fill=, ?lh=) so a combination can be
// shared; the inline script applies them before paint. Delete with ./options.ts.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button, FloatingPill } from "@/components/ui";
import { FILL_OPTIONS, FILL_PARAM, type FillOption, LH_DEFAULT, LH_MAX, LH_MIN, LH_PARAM, LH_PRESETS, LH_STEP } from "./options";

const LH_VAR = "--review-lh";
const names: Record<FillOption, string> = { current: "Current", a: "A", b: "B", c: "C" };

function setParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  window.history.replaceState(window.history.state, "", url);
}

const readFill = (): FillOption => {
  const f = document.documentElement.getAttribute("data-review-fill");
  return f === "a" || f === "b" || f === "c" ? f : "current";
};

const readLh = () => {
  const v = parseFloat(document.documentElement.style.getPropertyValue(LH_VAR));
  return v >= LH_MIN && v <= LH_MAX ? v : LH_DEFAULT;
};

// Both choices live on <html>: the fill as an attribute, the line height as a style var.
function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-review-fill", "data-review-lh", "style"] });
  return () => o.disconnect();
}

function chooseFill(f: FillOption) {
  const root = document.documentElement;
  if (f === "current") root.removeAttribute("data-review-fill");
  else root.setAttribute("data-review-fill", f);
  setParam(FILL_PARAM, f === "current" ? null : f);
}

// The default clears the override, so the real token shows.
function applyLh(v: number) {
  const root = document.documentElement;
  if (v === LH_DEFAULT) {
    root.style.removeProperty(LH_VAR);
    root.removeAttribute("data-review-lh");
  } else {
    root.style.setProperty(LH_VAR, String(v));
    root.setAttribute("data-review-lh", "");
  }
}

const fmt = (n: number) => n.toFixed(2);
// Gap between lines (line height minus type size) at the display role's two ends.
const gap = (lh: number, size: number) => (size * (lh - 1)).toFixed(1);

export function ReviewPanel() {
  const fill = useSyncExternalStore(subscribe, readFill, () => "current" as const);
  const lh = useSyncExternalStore(subscribe, readLh, () => LH_DEFAULT);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Apply from the URL again (the inline script doesn't run on client navigation, and a
    // remount follows the cleanup below); leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    const f = q.get(FILL_PARAM);
    if (f === "a" || f === "b" || f === "c") document.documentElement.setAttribute("data-review-fill", f);
    const l = parseFloat(q.get(LH_PARAM) ?? "");
    if (l >= LH_MIN && l <= LH_MAX) applyLh(l);
    return () => {
      document.documentElement.removeAttribute("data-review-fill");
      applyLh(LH_DEFAULT);
    };
  }, []);

  function chooseLh(v: number) {
    const value = Math.round(v * 100) / 100;
    applyLh(value);
    setParam(LH_PARAM, value === LH_DEFAULT ? null : String(value));
  }

  async function copy() {
    const text = `dark selected fill: ${names[fill]} · display line-height: ${fmt(lh)}`;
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
      className="pointer-events-none fixed inset-x-gutter bottom-gutter z-10 flex flex-wrap items-end justify-end gap-2 *:pointer-events-auto"
    >
      <FloatingPill layout="group" role="group" aria-label="Dark mode selected fill">
        {FILL_OPTIONS.map((f) =>
          f === fill ? (
            <Button key={f} variant="secondary" aria-pressed onClick={() => chooseFill(f)}>
              {names[f]}
            </Button>
          ) : (
            <Button key={f} variant="text" aria-pressed={false} onClick={() => chooseFill(f)}>
              {names[f]}
            </Button>
          ),
        )}
      </FloatingPill>
      <FloatingPill layout="group" role="group" aria-label="Headline line height">
        {LH_PRESETS.map((v) =>
          v === lh ? (
            <Button key={v} variant="secondary" aria-pressed onClick={() => chooseLh(v)}>
              {fmt(v)}
            </Button>
          ) : (
            <Button key={v} variant="text" aria-pressed={false} onClick={() => chooseLh(v)}>
              {fmt(v)}
            </Button>
          ),
        )}
        <Button variant="text" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </FloatingPill>
      <FloatingPill layout="bar" aria-label="Headline line height, fine">
        <output htmlFor="review-lh" className="shrink-0 text-ui text-ink nums-tabular" aria-live="polite">
          {fmt(lh)} · gap {gap(lh, 30)} / {gap(lh, 44)}px
        </output>
        <input
          id="review-lh"
          type="range"
          aria-label="Headline line height"
          min={LH_MIN}
          max={LH_MAX}
          step={LH_STEP}
          value={lh}
          onChange={(e) => chooseLh(parseFloat(e.target.value))}
          className="h-control min-w-0 flex-1 accent-primary"
        />
      </FloatingPill>
    </div>
  );
}
