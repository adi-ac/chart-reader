"use client";
// PROTOTYPE (2026-11-22): /proto/questions, Back as a square icon button. Button has no
// square, icon-only size, so this copies Button's text variant at the action size
// (src/components/ui/Button.tsx: the same classes for its fill, label color, hover, press
// and press scale; its disabled color is fainter, questions.css) and makes it as wide as it is tall: 48px under 640px,
// 38px from 640px. On a touch screen an invisible 44px circle (size-hit, as on a chart mark)
// takes the tap from 640px up, where the button is 38px. If Back ships as an icon, this
// belongs in Button as a size, not here. Delete src/app/proto with the prototype.
//
// No tooltip: gaps.md item 2 leaves single icon-only actions open. aria-label names it.
import { type ButtonHTMLAttributes } from "react";
import { ArrowLeftIcon } from "@/components/ui";

const classes = [
  // design-lint-allow: a list of properties to transition, not a design value (as in Button)
  "relative inline-flex shrink-0 select-none items-center justify-center rounded-button transition-[color,background-color,scale] duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed",
  // Square at the action size's heights.
  "size-control-action-phone sm:size-control-action",
  // Button's text variant, but for its disabled color: fainter than on-disabled, which is
  // too close to ink-muted on a control with no fill (PROPOSED, questions.css).
  "bg-transparent text-ink-muted enabled:hover:bg-fill-hover enabled:hover:text-ink enabled:active:bg-fill-pressed enabled:active:text-ink disabled:text-(--proto-on-disabled-quiet)",
  // Button's press scale for a button that fits its contents.
  "motion-safe:enabled:active:scale-98",
  // 44px on touch screens from 640px.
  "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-hit pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:rounded-button",
].join(" ");

export function BackButton(props: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style" | "children" | "type">) {
  return (
    <button type="button" aria-label="Previous question" className={classes} {...props}>
      <ArrowLeftIcon />
    </button>
  );
}
