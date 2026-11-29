// The live read's server side (handler.ts), with a fake Messages API and the in-memory store:
// nothing here calls Anthropic or spends anything. Covers the image check, the visitor's daily
// limit, the monthly cap, settling spend from usage, time limits and API errors.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { BetaMessage, MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import type { Reading } from "../../reading/contract";
import { splitWire, toWire } from "../../reading/schema";
import type { MessagesApi } from "../api";
import { costOf } from "../price";
import { type Live, describeTiming, handleRead } from "./handler";
import { MAX_BYTES, checkImage, dimensions } from "./image";
import { DAILY_READS, DAY_MS, MONTHLY_CAP_USD, RESERVE_USD, monthSpend } from "./limits";
import { memoryStore } from "./store";
import { addressKey, visitorId } from "./visitor";

const CROP: Reading = { path: "crop_to_single_chart", message: "This looks like a dashboard. Crop to one chart." };
const isCall2 = (params: MessageCreateParamsBase) => JSON.stringify(params.messages).includes("Step 2 of 2");

function message(body: unknown, outputTokens: number, stop: BetaMessage["stop_reason"] = "end_turn"): BetaMessage {
  return {
    model: "claude-opus-5-5",
    stop_reason: stop,
    stop_details: null,
    usage: { input_tokens: 800, output_tokens: outputTokens, cache_creation_input_tokens: 7000, cache_read_input_tokens: 0, iterations: null },
    content: [{ type: "text", text: JSON.stringify(body) }],
  } as unknown as BetaMessage;
}

type Fake = MessagesApi & { calls: number };
function fakeApi(opts: { reading?: Reading; error?: () => Error; hang?: boolean; refuse?: boolean } = {}): Fake {
  const wire = splitWire(toWire(opts.reading ?? ferryReading));
  const api: Fake = {
    calls: 0,
    async send(params, options) {
      api.calls++;
      if (opts.error) throw opts.error();
      if (opts.hang)
        await new Promise((_, reject) => options?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));
      if (opts.refuse) return message({}, 50, "refusal");
      return message(isCall2(params) ? wire.details : wire.structure, isCall2(params) ? 4000 : 2000);
    },
    async countTokens() {
      return 0;
    },
  };
  return api;
}

// A PNG's signature and IHDR, which is all checkImage reads.
function png(width: number, height: number, size = 64): Uint8Array {
  const b = new Uint8Array(size);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, width);
  new DataView(b.buffer).setUint32(20, height);
  return b;
}
const form = (...files: Uint8Array[]) => {
  const f = new FormData();
  for (const b of files) f.append("image", new Blob([b as Uint8Array<ArrayBuffer>], { type: "image/png" }), "chart.png");
  return f;
};
const headers = (ip = "203.0.113.7") => new Headers({ "x-forwarded-for": `${ip}, 10.0.0.1` });
const live = (api: MessagesApi, store = memoryStore()): Live & { store: ReturnType<typeof memoryStore> } => ({ api, store, secret: "test-secret" });
const NOW = Date.UTC(2026, 10, 27, 12);
const quiet = () => {};

test("with no key or no store, real reads are off and nothing is read", async () => {
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: null, now: NOW, log: quiet });
  assert.equal(r.status, 503);
  assert.deepEqual(r.body, { ok: false, code: "off" });
});

test("a chart's reading comes back, and the month's spend is what its two calls cost", async () => {
  const api = fakeApi();
  const l = live(api);
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: l, now: NOW, log: quiet });
  assert.equal(r.status, 200);
  assert.ok(r.body.ok && r.body.reading.path === "read");
  assert.equal(api.calls, 2);
  const u = (out: number) => ({ inputTokens: 800, outputTokens: out, cacheCreationInputTokens: 7000, cacheReadInputTokens: 0 });
  assert.ok(Math.abs((await monthSpend(l.store, NOW)) - (costOf(u(2000)) + costOf(u(4000)))) < 1e-6);
});

test("a failure path is a reading too (the paste screen turns it into a drop box message)", async () => {
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: live(fakeApi({ reading: CROP })), now: NOW, log: quiet });
  assert.ok(r.body.ok && r.body.reading.path === "crop_to_single_chart");
});

test("the server checks the image itself: one image, its type, its size and its sides", async () => {
  const l = live(fakeApi());
  const run = (f: FormData) => handleRead({ form: f, headers: headers(), live: l, now: NOW, log: quiet });
  assert.deepEqual((await run(form(png(800, 600), png(800, 600)))).body, { ok: false, code: "invalid", problem: "one_image" });
  assert.deepEqual((await run(new FormData())).body, { ok: false, code: "invalid", problem: "one_image" });
  assert.deepEqual((await run(form(new TextEncoder().encode("%PDF-1.4 not an image")))).body, { ok: false, code: "invalid", problem: "not_an_image" });
  const big = await run(form(png(800, 600, MAX_BYTES + 1)));
  assert.equal(big.status, 413);
  assert.deepEqual(big.body, { ok: false, code: "invalid", problem: "too_big" });
  assert.deepEqual((await run(form(png(9000, 600)))).body, { ok: false, code: "invalid", problem: "too_large" });
  assert.equal((l.api as Fake).calls, 0);
});

test("image sizes come from the header: PNG, JPEG, GIF and WebP", () => {
  assert.deepEqual(dimensions(png(1200, 857), "image/png"), { width: 1200, height: 857 });
  const jpeg = new Uint8Array(readFileSync("src/app/proto/paste/failures/blurry-photo.jpg"));
  assert.deepEqual(checkImage(jpeg), { ok: true, mediaType: "image/jpeg", width: 1200, height: 900 });
  const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x20, 0x03, 0x58, 0x02, 0, 0]);
  assert.deepEqual(checkImage(gif), { ok: true, mediaType: "image/gif", width: 800, height: 600 });
  const webp = new Uint8Array(30);
  webp.set(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8X"));
  webp.set([0x1f, 0x03, 0x00, 0x57, 0x02, 0x00], 24); // 800 − 1, 600 − 1, 24-bit little-endian
  assert.deepEqual(checkImage(webp), { ok: true, mediaType: "image/webp", width: 800, height: 600 });
});

test(`a visitor gets ${DAILY_READS} reads in any 24 hours, then waits for the oldest to age out`, async () => {
  const l = live(fakeApi());
  const at = (t: number, ip?: string) => handleRead({ form: form(png(800, 600)), headers: headers(ip), live: l, now: t, log: quiet });
  for (let i = 0; i < DAILY_READS; i++) assert.equal((await at(NOW + i * 1000)).status, 200);
  const sixth = await at(NOW + 10_000);
  assert.equal(sixth.status, 429);
  assert.deepEqual(sixth.body, { ok: false, code: "daily_limit", retryAt: NOW + DAY_MS });
  // Someone else isn't affected; the same visitor reads again once the first read is a day old.
  assert.equal((await at(NOW + 10_000, "198.51.100.4")).status, 200);
  assert.equal((await at(NOW + DAY_MS + 1)).status, 200);
});

test(`the month stops at $${MONTHLY_CAP_USD}: a read that would pass it is refused, and the visitor keeps their read`, async () => {
  const store = memoryStore();
  store.data.set("cr:read:spend:2026-11", Math.round((MONTHLY_CAP_USD - RESERVE_USD + 0.01) * 1_000_000));
  const l = live(fakeApi(), store);
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: l, now: NOW, log: quiet });
  assert.equal(r.status, 429);
  assert.deepEqual(r.body, { ok: false, code: "monthly_cap" });
  assert.equal((l.api as Fake).calls, 0);
  // Next month starts at zero.
  const next = await handleRead({ form: form(png(800, 600)), headers: headers(), live: l, now: Date.UTC(2026, 11, 1), log: quiet });
  assert.equal(next.status, 200);
  // The refused read's slot was given back: 5 more still fit today.
  for (let i = 0; i < DAILY_READS - 1; i++)
    assert.equal((await handleRead({ form: form(png(8, 6)), headers: headers(), live: l, now: Date.UTC(2026, 11, 1) + i + 1, log: quiet })).status, 200);
});

test("an API error gives the visitor's read back and keeps at least the reservation", async () => {
  const l = live(fakeApi({ error: () => Object.assign(new Error("overloaded"), { name: "InternalServerError", status: 529 }) }));
  const lines: string[] = [];
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: l, now: NOW, log: (s) => lines.push(s) });
  assert.equal(r.status, 502);
  assert.deepEqual(r.body, { ok: false, code: "unavailable" });
  assert.ok((await monthSpend(l.store, NOW)) >= RESERVE_USD - 1e-9);
  const reads = l.store.data.get(`cr:read:visitor:${visitorId("203.0.113.7", "test-secret")}`) as Map<string, number>;
  assert.equal(reads.size, 0);
  assert.deepEqual(lines, ["read: API error (InternalServerError 529)"]);
});

test("a read that runs past its time limit stops and says so", async () => {
  const l = live(fakeApi({ hang: true }));
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: l, now: NOW, timeoutMs: 30, log: quiet });
  assert.equal(r.status, 504);
  assert.deepEqual(r.body, { ok: false, code: "timeout" });
});

test("a read that gives no usable reading (a refusal) costs a read and says so", async () => {
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: live(fakeApi({ refuse: true })), now: NOW, log: quiet });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: false, code: "read_failed" });
});

test("a visitor is their address hashed with the secret, an IPv6 address by its /64", () => {
  assert.equal(addressKey("2001:db8:85a3:12:8a2e:370:7334:1"), "2001:db8:85a3:12::/64");
  assert.equal(addressKey("2001:db8:85a3:12::99"), "2001:db8:85a3:12::/64");
  assert.equal(addressKey("::ffff:203.0.113.7"), "203.0.113.7");
  assert.equal(visitorId("2001:db8:85a3:12::1", "s"), visitorId("2001:db8:85a3:12:ffff::2", "s"));
  assert.notEqual(visitorId("203.0.113.7", "s"), visitorId("203.0.113.7", "t"));
  assert.match(visitorId("203.0.113.7", "s"), /^[0-9a-f]{64}$/);
  assert.ok(!visitorId("203.0.113.7", "s").includes("203"));
});

// Where a read's time goes (2026-11-28): one log line per read, with each call's ms, when its first
// text came (where its thinking ended), its tokens and how much JSON it wrote. Counts only: never
// the image or the reading's text.
test("a read logs its timing: both calls' ms, tokens and text length, and no reading text", async () => {
  const lines: string[] = [];
  const r = await handleRead({ form: form(png(800, 600)), headers: headers(), live: live(fakeApi()), now: NOW, log: (s) => lines.push(s) });
  assert.equal(r.status, 200);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^read: ok in \d+ ms \| call 1 #1 \d+ ms \(in 800, cache write 7000, cache read 0, out 2000; \d+ chars\) \| call 2 #1 \d+ ms \(in 800, cache write 7000, cache read 0, out 4000; \d+ chars\) \| headline (within|outside) the rules \(\d+ \+ \d+ lines at 1440\)$/);
  assert.doesNotMatch(lines[0], new RegExp(ferryReading.headline.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
});

test("describeTiming names the retry and when the first text came", () => {
  const usage = { inputTokens: 42, outputTokens: 1196, cacheCreationInputTokens: 7390, cacheReadInputTokens: 0 };
  assert.equal(
    describeTiming(50512, [{ step: "call 1", attempt: 2, ms: 12034, firstTextMs: 9050, textChars: 1350, usage }]),
    " in 50512 ms | call 1 #2 12034 ms (text from 9050 ms; in 42, cache write 7390, cache read 0, out 1196; 1350 chars)",
  );
});
