// PROTOTYPE (2026-11-25): the drawn samples' readings measure every region off their own SVG,
// 560 × 400, as the ferry's does (src/app/test-screen/ferry-reading.ts). Delete with src/app/proto.
import type { Region } from "@/lib/reading/contract";

/** A box in the SVG's own units, as fractions of it. */
export const box = (x: number, y: number, width: number, height: number): Region => ({
  x: x / 560,
  y: y / 400,
  width: width / 560,
  height: height / 400,
});

/** A plotted point (its center), as an 8 × 8 box around it. */
export const dot = (x: number, y: number): Region => box(x - 4, y - 4, 8, 8);
