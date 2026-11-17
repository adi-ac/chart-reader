"use client";
// PROTOTYPE (2026-11-17): the /test-screen review panel. Three floating pills fixed at the
// bottom-right: the chart marks' resting edge, the headline size and the subheading size.
// Each choice goes into the URL (?edge=, ?head=, ?sub=) so a combination can be shared; the
// inline script in page.tsx applies them before paint. Delete with ./options.ts.
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { Button, FloatingPill } from "@/components/ui";
import {
  EDGES,
  EDGE_LABELS,
  EDGE_PARAM,
  HEADS,
  HEAD_DEFAULT,
  HEAD_PARAM,
  SUBS,
  SUB_DEFAULT,
  SUB_PARAM,
  headId,
} from "./options";

type Key = { param: string; attr: string; fallback: string };
const EDGE: Key = { param: EDGE_PARAM, attr: "data-review-edge", fallback: "current" };
const HEAD: Key = { param: HEAD_PARAM, attr: "data-review-head", fallback: HEAD_DEFAULT };
const SUB: Key = { param: SUB_PARAM, attr: "data-review-sub", fallback: SUB_DEFAULT };
const KEYS = [EDGE, HEAD, SUB];

// Every choice lives on <html> as an attribute; no attribute is the current value.
function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: KEYS.map((k) => k.attr) });
  return () => o.disconnect();
}

const read = (k: Key) => () => document.documentElement.getAttribute(k.attr) ?? k.fallback;

function choose(k: Key, v: string) {
  const root = document.documentElement;
  const url = new URL(window.location.href);
  if (v === k.fallback) {
    root.removeAttribute(k.attr);
    url.searchParams.delete(k.param);
  } else {
    root.setAttribute(k.attr, v);
    url.searchParams.set(k.param, v);
  }
  window.history.replaceState(window.history.state, "", url);
}

function Group({ label, k, options }: { label: string; k: Key; options: { id: string; text: string }[] }) {
  const current = useSyncExternalStore(subscribe, read(k), () => k.fallback);
  return (
    <FloatingPill role="group" aria-label={label}>
      <span aria-hidden="true" className="px-1.5 text-label text-ink-muted">
        {label}
      </span>
      {options.map((o) =>
        o.id === current ? (
          <Button key={o.id} variant="secondary" aria-pressed onClick={() => choose(k, o.id)}>
            {o.text}
          </Button>
        ) : (
          <Button key={o.id} variant="text" aria-pressed={false} onClick={() => choose(k, o.id)}>
            {o.text}
          </Button>
        ),
      )}
    </FloatingPill>
  );
}

export function ReviewPanel(): ReactNode {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Apply from the URL again in case the page was reached by client navigation, which
    // doesn't run the inline script; leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    for (const k of KEYS) {
      const v = q.get(k.param);
      if (v && v !== k.fallback) document.documentElement.setAttribute(k.attr, v);
    }
    // Room at the bottom of the page, so the panel never covers the last of the reading, and
    // scroll padding, so a control that takes keyboard focus never scrolls in under it.
    const body = document.body;
    const root = document.documentElement;
    const panel = ref.current;
    const ro = new ResizeObserver(() => {
      if (!panel) return;
      const room = `${panel.offsetHeight + 24}` + "px";
      body.style.paddingBottom = room;
      root.style.scrollPaddingBottom = room;
    });
    if (panel) ro.observe(panel);
    return () => {
      ro.disconnect();
      body.style.removeProperty("padding-bottom");
      root.style.removeProperty("scroll-padding-bottom");
      for (const k of KEYS) document.documentElement.removeAttribute(k.attr);
    };
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Review panel"
      className="pointer-events-none fixed inset-x-gutter bottom-gutter z-10 flex flex-wrap items-end justify-end gap-2 *:pointer-events-auto"
    >
      <Group label="Mark edge" k={EDGE} options={EDGES.map((e) => ({ id: e, text: EDGE_LABELS[e] }))} />
      <Group label="Headline" k={HEAD} options={HEADS.map((h) => ({ id: headId(h), text: `${h[0]}/${h[1]}` }))} />
      <Group label="Subheading" k={SUB} options={SUBS.map((s) => ({ id: String(s), text: String(s) }))} />
    </div>
  );
}
