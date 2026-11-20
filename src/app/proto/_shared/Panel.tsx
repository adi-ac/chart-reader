"use client";
// PROTOTYPE (2026-11-20): the shared control panel (CONTROLS.md), here for /proto/desktop-edge.
// Discrete sliders and on/off switches, each kept in the URL, plus Today / Picks and Copy. Picks go onto <html> as data-<prefix>-<id> attributes; each
// prototype's CSS does the rest, so the page itself never re-renders. Each control can show
// readout lines, looked up by the current values of the controls they depend on.
// Bottom-right from 768px; below that, a bar at the bottom that opens. Delete
// src/app/proto with the prototype.
import { useEffect, useId, useState, useSyncExternalStore } from "react";

export type Line = { text: string; level?: "edge" | "fail" };
export type PanelControl = {
  id: string;
  label: string;
  today: string;
  options: { value: string; label: string }[];
  // Readouts under the slider: keyed by the values of `deps`, joined with "|".
  lines?: { deps: string[]; table: Record<string, Line[]> };
};

// An on/off switch, kept in the URL as on/off. `note` is a live line under it.
export type PanelSwitch = { id: string; label: string; note?: (on: boolean) => string };

type Props = { title: string; prefix: string; controls: PanelControl[]; switches?: PanelSwitch[] };

const attr = (prefix: string, id: string) => `data-${prefix}-${id}`;

const noop = () => () => {};

export function ProtoPanel(props: Props) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted ? <Panel {...props} /> : null;
}

function setParam(name: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(name, value);
  window.history.replaceState(window.history.state, "", url);
}

function Panel({ title, prefix, controls, switches = [] }: Props) {
  const id = useId();
  const root = document.documentElement;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(controls.map((c) => [c.id, root.getAttribute(attr(prefix, c.id)) ?? c.today])),
  );
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(switches.map((s) => [s.id, root.getAttribute(attr(prefix, s.id)) === "on"])),
  );
  const [view, setView] = useState(() => root.getAttribute(`data-${prefix}-view`) ?? "picks");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Leaving the route (a client navigation) puts today's tokens back.
  useEffect(
    () => () => {
      for (const c of controls) document.documentElement.removeAttribute(attr(prefix, c.id));
      for (const s of switches) document.documentElement.removeAttribute(attr(prefix, s.id));
      document.documentElement.removeAttribute(`data-${prefix}-view`);
    },
    [controls, switches, prefix],
  );

  const set = (c: PanelControl, v: string) => {
    setValues((p) => ({ ...p, [c.id]: v }));
    document.documentElement.setAttribute(attr(prefix, c.id), v);
    setParam(c.id, v);
  };
  const flip = (s: PanelSwitch, v: boolean) => {
    setOn((p) => ({ ...p, [s.id]: v }));
    document.documentElement.setAttribute(attr(prefix, s.id), v ? "on" : "off");
    setParam(s.id, v ? "on" : "off");
  };
  const show = (v: "today" | "picks") => {
    setView(v);
    document.documentElement.setAttribute(`data-${prefix}-view`, v);
    setParam("view", v);
  };
  const linesFor = (c: PanelControl) => (c.lines ? (c.lines.table[c.lines.deps.map((d) => values[d]).join("|")] ?? []) : []);
  const label = (c: PanelControl) => c.options.find((o) => o.value === values[c.id])?.label ?? values[c.id];
  const summary = controls
    .map((c) => [`${c.label}: ${label(c)}`, ...linesFor(c).map((l) => l.text)].join(", "))
    .concat(switches.map((s) => `${s.label}: ${on[s.id] ? "on" : "off"}`))
    .join(" · ");

  return (
    <aside className="proto-panel" data-open={open || undefined} aria-label={`${title} controls`}>
      <div className="proto-panel-head">
        <button type="button" className="proto-panel-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {title}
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
          const i = Math.max(0, c.options.findIndex((o) => o.value === values[c.id]));
          return (
            <div key={c.id} className="proto-panel-row">
              <label htmlFor={`${id}-${c.id}`}>
                <span>{c.label}</span>
                <output>
                  {label(c)}
                  {values[c.id] === c.today ? " (today)" : ""}
                </output>
              </label>
              <input
                id={`${id}-${c.id}`}
                type="range"
                min={0}
                max={c.options.length - 1}
                step={1}
                value={i}
                aria-valuetext={label(c)}
                onChange={(e) => set(c, c.options[Number(e.target.value)].value)}
              />
              {linesFor(c).map((l, k) => (
                <div key={k} className="proto-panel-line" data-level={l.level}>
                  {l.text}
                </div>
              ))}
            </div>
          );
        })}
        {switches.map((s) => (
          <div key={s.id} className="proto-panel-row">
            <label className="proto-panel-switch">
              <span>{s.label}</span>
              <input type="checkbox" role="switch" checked={on[s.id]} onChange={(e) => flip(s, e.target.checked)} />
            </label>
            {s.note ? <div className="proto-panel-line">{s.note(on[s.id])}</div> : null}
          </div>
        ))}
      </div>
    </aside>
  );
}
