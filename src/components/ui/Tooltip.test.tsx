// Tooltip (2026-12-03): the floating pill's look, hidden from screen readers (the control's own
// name says it), and closed unless held open.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { IconButton } from "./IconButton";
import { PlayIcon } from "./icons";
import { Tooltip, TooltipGroup } from "./Tooltip";

const html = (open?: boolean) =>
  renderToStaticMarkup(
    <TooltipGroup>
      <Tooltip label="Walkthrough" open={open}>
        <IconButton icon={<PlayIcon />} label="Walkthrough" />
      </Tooltip>
    </TooltipGroup>,
  );

test("the label is aria-hidden, so the button's own name is heard once", () => {
  assert.match(html(true), /<span aria-hidden="true"[^>]*>Walkthrough<\/span>/);
  assert.match(html(true), /<button[^>]*aria-label="Walkthrough"/);
});

test("a floating pill's look: surface, a one-pixel nav-edge ring, the pill's radius, text-caption in ink, no shadow", () => {
  const tip = html(true).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1];
  for (const token of ["bg-surface", "ring-1", "ring-nav-edge", "rounded-nav", "text-caption-450", "text-ink", "mt-2", "top-full"]) assert.ok(tip.split(" ").includes(token), token);
  assert.doesNotMatch(tip, /shadow/);
});

test("closed unless open: invisible and transparent, and it never takes the pointer", () => {
  const closed = html().match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1];
  assert.ok(closed.includes("invisible") && closed.includes("opacity-0") && closed.includes("pointer-events-none"));
  const open = html(true).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1];
  assert.ok(open.includes("visible") && open.includes("opacity-100"));
});

test("Soft (a candidate): tag-radius corners, no edge, its own fill and soft shadow", () => {
  const soft = renderToStaticMarkup(
    <Tooltip label="Walkthrough" open variant="soft">
      <IconButton icon={<PlayIcon />} label="Walkthrough" />
    </Tooltip>,
  ).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1].split(" ");
  for (const token of ["rounded-tag", "bg-surface-soft", "shadow-tooltip-soft", "text-caption-450", "text-ink", "mt-2"]) assert.ok(soft.includes(token), token);
  for (const token of ["ring-1", "ring-nav-edge", "rounded-nav", "bg-surface"]) assert.ok(!soft.includes(token), token);
});

test("Inverted (a candidate): the ink as the fill, the page color as the text, Soft's corners and shadow", () => {
  const inverted = renderToStaticMarkup(
    <Tooltip label="Walkthrough" open variant="inverted">
      <IconButton icon={<PlayIcon />} label="Walkthrough" />
    </Tooltip>,
  ).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1].split(" ");
  for (const token of ["rounded-tag", "bg-tooltip-inverted", "text-page", "shadow-tooltip-soft", "text-caption-450", "mt-2"]) assert.ok(inverted.includes(token), token);
  for (const token of ["ring-1", "text-ink", "bg-surface"]) assert.ok(!inverted.includes(token), token);
});

test("the text is caption at 450, text-caption-450; tracking (a candidate) swaps in a tighter role", () => {
  const cls = (tracking?: "0" | "-0.025") =>
    renderToStaticMarkup(
      <Tooltip label="Walkthrough" open variant="inverted" tracking={tracking}>
        <IconButton icon={<PlayIcon />} label="Walkthrough" />
      </Tooltip>,
    ).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1].split(" ");
  assert.ok(cls().includes("text-caption-450"));
  assert.ok(cls("0").includes("text-caption-450-track-0"));
  assert.ok(cls("-0.025").includes("text-caption-450-track-n025"));
  assert.ok(!cls("-0.025").includes("text-caption-450"), "one type role");
});
