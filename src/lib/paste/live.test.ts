// The drop box's messages when a real read gives no reading, and the privacy line: Adi's wording
// (2026-11-28), exactly, with curly apostrophes.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PRIVACY_NOTE, liveMessage } from "./live";

const now = new Date(2026, 10, 28, 15, 0).getTime();
const december1 = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" }).format(new Date(2026, 11, 1));
const at = (t: number) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(t);

test("daily limit: unchanged, with the time the next read frees up", () => {
  const retryAt = now + 3 * 3600_000;
  assert.equal(liveMessage({ ok: false, code: "daily_limit", retryAt }, now), `You’ve used today’s 5 chart reads. You can read another after ${at(retryAt)}, or try a sample below.`);
});

test("monthly cap: Adi's wording, until the first of next month", () => {
  assert.equal(
    liveMessage({ ok: false, code: "monthly_cap" }, now),
    `ChartReader has reached this month’s reading limit, so new charts can’t be read until ${december1}. You can still try a sample below.`,
  );
});

test("time-out: Adi's wording", () => {
  assert.equal(liveMessage({ ok: false, code: "timeout" }, now), "Reading this chart took too long. Please try again, or upload a simpler chart.");
});

test("no usable reading: unchanged", () => {
  assert.equal(liveMessage({ ok: false, code: "read_failed" }, now), "ChartReader couldn’t finish reading this chart. Please try again, or upload a clearer chart.");
});

test("the server refused the image: Adi's wording", () => {
  assert.equal(liveMessage({ ok: false, code: "invalid" }, now), "That image can’t be read. Upload a PNG, JPEG, WebP, or HEIC screenshot or photo of a chart.");
});

test("API or store down, or off: unchanged", () => {
  for (const code of ["unavailable", "off"] as const)
    assert.equal(liveMessage({ ok: false, code }, now), "ChartReader can’t read charts right now. Please try again in a few minutes.");
});

test("the privacy line", () => {
  assert.equal(PRIVACY_NOTE, "Charts you add are sent to Anthropic’s Claude to be read. ChartReader doesn’t store them.");
});

test("every message uses curly apostrophes", () => {
  for (const code of ["daily_limit", "monthly_cap", "timeout", "read_failed", "invalid", "unavailable"] as const)
    assert.doesNotMatch(liveMessage({ ok: false, code, retryAt: now }, now), /'/);
  assert.doesNotMatch(PRIVACY_NOTE, /'/);
});
