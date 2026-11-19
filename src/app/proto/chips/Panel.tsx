"use client";
// PROTOTYPE (2026-11-19): the /proto/chips control panel (CONTROLS.md). Four discrete
// sliders, one per token's share multiplier, each kept in the URL (?cf ?uf ?ci ?ui). Picks
// go onto <html> as attributes; the CSS from options.ts does the rest, so the page itself
// never re-renders. Today / Picks flips between today's tokens and the picks in one click.
// Bottom-right from 768px; below that, a bar at the bottom that opens. Delete with the rest
// of src/app/proto/chips.
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { Contrast, Control } from "./options";

type Props = {
  controls: Control[];
  attrs: Record<"view" | "cf" | "uf" | "ci" | "ui", string>;
  waiting: { fill: number; icon: number };
  contrast: { confirmed: Contrast[][]; unconfirmed: Contrast[][] };
};

const noop = () => () => {};

export function ChipsPanel(props: Props) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted ? <Panel {...props} /> : null;
}

function readIndex(c: Control, attr: string) {
  const v = document.documentElement.getAttribute(attr);
  const i = c.options.findIndex((o) => String(o.k) === v);
  return i === -1 ? c.options.findIndex((o) => o.k === c.today) : i;
}

function setParam(name: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(name, value);
  window.history.replaceState(window.history.state, "", url);
}

function Panel({ controls, attrs, waiting, contrast }: Props) {
  const id = useId();
  const [picks, setPicks] = useState(() => Object.fromEntries(controls.map((c) => [c.id, readIndex(c, attrs[c.id])])));
  const [view, setView] = useState(() => document.documentElement.getAttribute(attrs.view) ?? "picks");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Leaving the route (a client navigation) puts today's chips back.
  useEffect(
    () => () => {
      for (const a of Object.values(attrs)) document.documentElement.removeAttribute(a);
    },
    [attrs],
  );

  const pick = (c: Control, i: number) => {
    setPicks((p) => ({ ...p, [c.id]: i }));
    const k = String(c.options[i].k);
    document.documentElement.setAttribute(attrs[c.id], k);
    setParam(c.id, k);
  };
  const show = (v: "today" | "picks") => {
    setView(v);
    document.documentElement.setAttribute(attrs.view, v);
    setParam("view", v);
  };

  const opt = (cid: string) => {
    const c = controls.find((x) => x.id === cid)!;
    return c.options[picks[cid]];
  };
  const pair = (s: "confirmed" | "unconfirmed") => {
    const [f, i] = s === "confirmed" ? ["cf", "ci"] : ["uf", "ui"];
    return contrast[s][picks[f]][picks[i]];
  };
  const summary = controls.map((c) => `${c.label} ×${opt(c.id).k} (C ${opt(c.id).C.toFixed(3)})`).join(" · ");

  return (
    <aside className="proto-panel" data-open={open || undefined} aria-label="Chip controls">
      <div className="proto-panel-head">
        <button type="button" className="proto-panel-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          Chips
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
          const o = opt(c.id);
          const ref = c.id === "cf" || c.id === "uf" ? waiting.fill : waiting.icon;
          return (
            <div key={c.id} className="proto-panel-row">
              <label htmlFor={`${id}-${c.id}`}>
                <span>{c.label}</span>
                <output>
                  ×{o.k}
                  {o.k === c.today ? " (today)" : ""} · C {o.C.toFixed(3)} · Waiting {ref.toFixed(3)}
                </output>
              </label>
              <input
                id={`${id}-${c.id}`}
                type="range"
                min={0}
                max={c.options.length - 1}
                step={1}
                value={picks[c.id]}
                aria-valuetext={`×${o.k}, chroma ${o.C.toFixed(3)}`}
                onChange={(e) => pick(c, Number(e.target.value))}
              />
              <div className="proto-panel-flag" data-level={o.flag?.level}>
                {o.flag ? (o.flag.level === "lost" ? `Loses its hue: ${o.flag.note}` : `Borderline: ${o.flag.note}`) : " "}
              </div>
            </div>
          );
        })}
        {(["confirmed", "unconfirmed"] as const).map((s) => {
          const r = pair(s);
          return (
            <div key={s} className="proto-panel-contrast" data-fail={r.ratio < 3 || undefined}>
              {s === "confirmed" ? "Confirmed" : "Unconfirmed"} icon on fill: {r.ratio.toFixed(2)}:1 · Lc {r.lc.toFixed(1)}
              {r.ratio >= 3 ? " ✓ 3:1" : " ✗ under 3:1"}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
