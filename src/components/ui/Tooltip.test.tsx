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
  for (const token of ["bg-surface", "ring-1", "ring-nav-edge", "rounded-nav", "text-caption", "text-ink", "mt-2", "top-full"]) assert.ok(tip.split(" ").includes(token), token);
  assert.doesNotMatch(tip, /shadow/);
});

test("closed unless open: invisible and transparent, and it never takes the pointer", () => {
  const closed = html().match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1];
  assert.ok(closed.includes("invisible") && closed.includes("opacity-0") && closed.includes("pointer-events-none"));
  const open = html(true).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1];
  assert.ok(open.includes("visible") && open.includes("opacity-100"));
});
