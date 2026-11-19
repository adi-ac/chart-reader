"use client";
// PROTOTYPE (2026-11-19): the /proto/icons control panel (CONTROLS.md). Two discrete
// sliders, the Confirmed and Unconfirmed icons' lightness, each kept in the URL (?ci ?ui).
// Picks go onto <html> as attributes; the CSS from options.ts does the rest, so the page
// itself never re-renders. Today / Picks flips between today's tokens and the picks.
// Bottom-right from 768px; below that, a bar at the bottom that opens. Delete with the rest
// of src/app/proto/icons.
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { Control } from "./options";

type Props = {
  controls: Control[];
  attrs: Record<"view" | "ci" | "ui", string>;
  waitingIcon: number;
};

const noop = () => () => {};

export function IconsPanel(props: Props) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted ? <Panel {...props} /> : null;
}

function readIndex(c: Control, attr: string) {
  const v = document.documentElement.getAttribute(attr);
  const i = c.options.findIndex((o) => String(o.v) === v);
  return i === -1 ? c.options.findIndex((o) => o.v === c.today) : i;
}

function setParam(name: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(name, value);
  window.history.replaceState(window.history.state, "", url);
}

function Panel({ controls, attrs, waitingIcon }: Props) {
  const id = useId();
  const [picks, setPicks] = useState(() => Object.fromEntries(controls.map((c) => [c.id, readIndex(c, attrs[c.id])])));
  const [view, setView] = useState(() => document.documentElement.getAttribute(attrs.view) ?? "picks");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Leaving the route (a client navigation) puts today's icons back.
  useEffect(
    () => () => {
      for (const a of Object.values(attrs)) document.documentElement.removeAttribute(a);
    },
    [attrs],
  );

  const pick = (c: Control, i: number) => {
    setPicks((p) => ({ ...p, [c.id]: i }));
    const v = String(c.options[i].v);
    document.documentElement.setAttribute(attrs[c.id], v);
    setParam(c.id, v);
  };
  const show = (v: "today" | "picks") => {
    setView(v);
    document.documentElement.setAttribute(attrs.view, v);
    setParam("view", v);
  };

  const summary = controls
    .map((c) => {
      const o = c.options[picks[c.id]];
      return `${c.label} L ${o.v} (C ${o.C.toFixed(3)}, ${o.ratio.toFixed(2)}:1 on its fill)`;
    })
    .join(" · ");

  return (
    <aside className="proto-panel" data-open={open || undefined} aria-label="Icon controls">
      <div className="proto-panel-head">
        <button type="button" className="proto-panel-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          Icons
        </button>
        <div className="proto-panel-seg" role="group" aria-label="Compare">
          {(["today", "picks"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => show(v)}>
              {v === "today" ? "Today" : "Picks"}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="proto-panel-copy"
          onClick={() => {
            navigator.clipboard?.writeText(summary).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            });
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="proto-panel-body">
        {controls.map((c) => {
          const o = c.options[picks[c.id]];
          const ok = o.ratio >= 3;
          return (
            <div key={c.id} className="proto-panel-row">
              <label htmlFor={`${id}-${c.id}`}>
                <span>{c.label}</span>
                <output>
                  L {o.v}
                  {o.v === c.today ? " (today)" : ""} · C {o.C.toFixed(3)} · Waiting {waitingIcon.toFixed(3)}
                </output>
              </label>
              <input
                id={`${id}-${c.id}`}
                type="range"
                min={0}
                max={c.options.length - 1}
                step={1}
                value={picks[c.id]}
                aria-valuetext={`Lightness ${o.v}, chroma ${o.C.toFixed(3)}`}
                onChange={(e) => pick(c, Number(e.target.value))}
              />
              <div className="proto-panel-contrast" data-fail={!ok || undefined}>
                Icon on fill {o.ratio.toFixed(2)}:1 · Lc {o.lc.toFixed(1)}
                {o.checkLc !== undefined ? ` · check on icon ${o.ratio.toFixed(2)}:1 · Lc ${o.checkLc.toFixed(1)}` : ""}
                {ok ? " ✓ 3:1" : " ✗ under 3:1"}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
