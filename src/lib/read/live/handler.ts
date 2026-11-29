// The live read, behind src/app/api/read/route.ts (docs/decisions/reading.md, "The read is real").
// Plain functions over a store and the Messages API, so the tests drive them with fakes
// (handler.test.ts) and no test spends anything.
//
// One request is one image in a multipart form (field "image"). In order: real reads must be on
// (a key and a store configured), the image must pass checkImage, the visitor must have a read
// left today, and the month must have room under the cap. Then readChart reads it with the
// existing prompt and model, under a time limit, and its cost is settled from the API's own usage.
// The key never leaves the server: it isn't in any response or log line.
import type { Reading } from "../../reading/contract";
import type { MessagesApi } from "../api";
import { costOf } from "../price";
import { type CallTiming, readChart } from "../readChart";
import { checkImage, type ImageCheck } from "./image";
import { returnSlot, reserveSpend, settleSpend, takeSlot } from "./limits";
import type { Store } from "./store";
import { clientIp, visitorId } from "./visitor";

/** What the paste screen gets back. */
export type ReadResult =
  | { ok: true; reading: Reading }
  | {
      ok: false;
      code:
        | "off" // real reads aren't configured: the paste screen reads as before
        | "invalid" // not one image the read takes
        | "daily_limit" // this visitor's 5 reads in 24 hours are used
        | "monthly_cap" // the month's spending cap is reached
        | "timeout" // the read took longer than READ_TIMEOUT_MS
        | "unavailable" // the API or the store answered with an error
        | "read_failed"; // the read ran but gave no usable reading (refusal, cut off, broke the contract)
      problem?: Exclude<ImageCheck, { ok: true }>["problem"] | "one_image";
      retryAt?: number;
    };

export type Live = {
  api: MessagesApi;
  store: Store;
  /** The secret the visitor's address is hashed with. */
  secret: string;
};

/** A read must finish inside the function's limit (route.ts, maxDuration 300 s) with time to answer. */
export const READ_TIMEOUT_MS = 280_000;

const json = (status: number, body: ReadResult) => ({ status, body });

export async function handleRead({
  form,
  headers,
  live,
  now = Date.now(),
  signal,
  timeoutMs = READ_TIMEOUT_MS,
  log = (line: string) => console.error(line),
}: {
  form: FormData;
  headers: Headers;
  live: Live | null;
  now?: number;
  /** The request's own signal: a person who leaves stops the read. */
  signal?: AbortSignal;
  timeoutMs?: number;
  log?: (line: string) => void;
}): Promise<{ status: number; body: ReadResult }> {
  if (!live) return json(503, { ok: false, code: "off" });

  // One image, nothing else.
  const entries = [...form.entries()];
  const file = entries.length === 1 && entries[0][0] === "image" ? entries[0][1] : null;
  if (!(file instanceof Blob)) return json(400, { ok: false, code: "invalid", problem: "one_image" });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = checkImage(bytes);
  if (!image.ok) return json(image.problem === "too_big" ? 413 : 400, { ok: false, code: "invalid", problem: image.problem });

  const visitor = visitorId(clientIp(headers) ?? "unknown", live.secret);
  let slot: Awaited<ReturnType<typeof takeSlot>>;
  let reservation: Awaited<ReturnType<typeof reserveSpend>>;
  try {
    slot = await takeSlot(live.store, visitor, now);
    if (!slot.ok) return json(429, { ok: false, code: "daily_limit", retryAt: slot.retryAt });
    reservation = await reserveSpend(live.store, now);
    if (!reservation.ok) {
      await returnSlot(live.store, visitor, slot.member);
      return json(429, { ok: false, code: "monthly_cap" });
    }
  } catch (e) {
    log(`read: store error (${(e as Error).name})`);
    return json(503, { ok: false, code: "unavailable" });
  }

  // What the read has cost so far, from each call's usage as it returns, and each call's timing,
  // for the log line (2026-11-28: where a read's time goes, in Vercel's logs).
  let spent = 0;
  const calls: CallTiming[] = [];
  const started = Date.now();
  const timing = () => describeTiming(Date.now() - started, calls);
  // Its own timer, not AbortSignal.timeout, whose timer doesn't keep the process alive.
  const timer = new AbortController();
  const timeout = timer.signal;
  const clock = setTimeout(() => timer.abort(), timeoutMs);
  try {
    const outcome = await readChart(
      live.api,
      { data: Buffer.from(bytes), mediaType: image.mediaType },
      {
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        onUsage: (u) => (spent += costOf(u)),
        onCall: (c) => calls.push(c),
      },
    );
    await settleSpend(live.store, reservation, spent);
    if (!outcome.ok) {
      log(`read: no reading (${outcome.failure.kind})${timing()}`);
      return json(200, { ok: false, code: "read_failed" });
    }
    // Adi's headline rules (2026-11-30): line counts only, never the text. A miss still shows.
    const fit = outcome.meta.headlineFit;
    const headline = fit ? ` | headline ${fit.ok ? "within the rules" : "outside the rules"} (${fit.headlineLines} + ${fit.subheadingLines} lines at 1440)` : "";
    log(`read: ok${timing()}${headline}`);
    return json(200, { ok: true, reading: outcome.reading });
  } catch (e) {
    // A call that was cut off or failed may still have been billed for what it wrote, which its
    // usage never reported: keep at least the reservation.
    const err = e as Error & { status?: number };
    log(`read: ${timeout.aborted ? "timed out" : signal?.aborted ? "left" : `API error (${err.name}${err.status ? ` ${err.status}` : ""})`}${calls.length > 0 ? timing() : ""}`);
    try {
      await settleSpend(live.store, reservation, Math.max(spent, reservation.reserved / 1_000_000));
      await returnSlot(live.store, visitor, slot.member);
    } catch {
      log("read: store error while settling");
    }
    return timeout.aborted ? json(504, { ok: false, code: "timeout" }) : json(502, { ok: false, code: "unavailable" });
  } finally {
    clearTimeout(clock);
  }
}

/**
 * The read's timing for the log: the whole read, then each call that returned, with its attempt
 * (#2 is the retry after a contract violation), its ms, when its first text arrived (where its
 * thinking ended), its tokens and the length of the JSON it wrote. Counts only: never image data
 * or reading text.
 *   " in 50512 ms | call 1 #1 12034 ms (text from 9050 ms; in 42, cache write 7390, cache read 0, out 1196; 1350 chars) | call 2 #1 …"
 */
export function describeTiming(totalMs: number, calls: readonly CallTiming[]): string {
  const call = (c: CallTiming) =>
    `${c.step} #${c.attempt} ${c.ms} ms (${c.firstTextMs === null ? "" : `text from ${c.firstTextMs} ms; `}in ${c.usage.inputTokens}, cache write ${c.usage.cacheCreationInputTokens}, cache read ${c.usage.cacheReadInputTokens}, out ${c.usage.outputTokens}; ${c.textChars} chars)`;
  return ` in ${totalMs} ms${calls.map((c) => ` | ${call(c)}`).join("")}`;
}

/** Whether real reads are on, for the paste screen to ask before it uploads. */
export function readStatus(live: Live | null): { enabled: boolean } {
  return { enabled: live !== null };
}
