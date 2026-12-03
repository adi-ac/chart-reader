// Tooltip (Adi, 2026-12-03): inverted against the page, 6px corners, no edge, a soft shadow (light
// mode only, by its color), the tooltip type role; hidden from screen readers (the control's own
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
const classes = (open?: boolean) => html(open).match(/<span aria-hidden="true"[^>]*class="([^"]*)"/)![1].split(" ");

test("the label is aria-hidden, so the button's own name is heard once", () => {
  assert.match(html(true), /<span aria-hidden="true"[^>]*>Walkthrough<\/span>/);
  assert.match(html(true), /<button[^>]*aria-label="Walkthrough"/);
});

test("its look: the inverted fill, page-colored text, tag corners, the tooltip shadow and type, no edge", () => {
  const tip = classes(true);
  for (const token of ["rounded-tag", "bg-tooltip-inverted", "text-page", "shadow-tooltip", "text-tooltip", "px-2.5", "py-1", "mt-2", "top-full"]) assert.ok(tip.includes(token), token);
  for (const token of ["ring-1", "ring-nav-edge", "rounded-nav", "bg-surface", "text-ink", "text-caption"]) assert.ok(!tip.includes(token), token);
});

test("closed unless open: invisible and transparent, and it never takes the pointer", () => {
  const closed = classes();
  assert.ok(closed.includes("invisible") && closed.includes("opacity-0") && closed.includes("pointer-events-none"));
  const open = classes(true);
  assert.ok(open.includes("visible") && open.includes("opacity-100"));
});
