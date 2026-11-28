// PROTOTYPE (2026-11-27): the paste screen's side of the real read (docs/decisions/reading.md, "The
// read is real"; src/app/api/read/route.ts). A pasted, dropped or chosen image is shrunk to what the
// model reads at most and posted; the samples keep their stored readings and never call it. With
// real reads off (no key or no store on the server), the paste screen reads as before.
// Delete src/app/proto with the prototype.
import type { Reading } from "@/lib/reading/contract";
import type { ReadResult } from "@/lib/read/live/handler";

/** Whether the server reads for real. Any failure to ask counts as off. */
export async function readsAreReal(): Promise<boolean> {
  try {
    const r = await fetch("/api/read", { cache: "no-store" });
    return r.ok && ((await r.json()) as { enabled: boolean }).enabled === true;
  } catch {
    return false;
  }
}

// What the model reads at most (Claude Opus 5.5: 2576 px on the long side, 3.75 megapixels): a
// bigger image is scaled down by the API anyway, so it's scaled here first, which also keeps the
// upload under Vercel's 4.5 MB request limit.
const LONG_SIDE = 2576;
const PIXELS = 3_750_000;
const UPLOAD_BYTES = 4_000_000;
const SENDABLE = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/** The image as it's sent: as is when the model takes it, else drawn smaller as a PNG (a JPEG if
 *  the PNG is still over UPLOAD_BYTES). An SVG is always drawn, since the API doesn't take one. */
export async function prepareForRead(file: Blob, size: { width: number; height: number }): Promise<Blob> {
  const scale = Math.min(1, LONG_SIDE / Math.max(size.width, size.height), Math.sqrt(PIXELS / (size.width * size.height)));
  if (scale === 1 && SENDABLE.includes(file.type) && file.size <= UPLOAD_BYTES) return file;
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(size.width * scale));
  canvas.height = Math.max(1, Math.round(size.height * scale));
  const ctx = canvas.getContext("2d")!;
  // A transparent chart reads on white, as it's shown.
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string, quality?: number) =>
    new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No image"))), type, quality));
  const png = await encode("image/png");
  return png.size <= UPLOAD_BYTES ? png : encode("image/jpeg", 0.9);
}

export type LiveRead = { ok: true; reading: Reading } | { ok: false; code: Exclude<ReadResult, { ok: true }>["code"]; retryAt?: number };

/** One real read. A network failure counts as the reader being unavailable. */
export async function readForReal(image: Blob, signal: AbortSignal): Promise<LiveRead> {
  const form = new FormData();
  form.append("image", image, "chart");
  try {
    const r = await fetch("/api/read", { method: "POST", body: form, signal });
    const body = (await r.json()) as ReadResult;
    return body.ok ? { ok: true, reading: body.reading } : { ok: false, code: body.code, retryAt: body.retryAt };
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    return { ok: false, code: "unavailable" };
  }
}

// The drop box's messages when a real read can't give a reading (proposed 2026-11-27; Adi's wording
// 2026-11-28). Each shows in the drop box as a file message (DropMessage, kind "file").
const time = (at: number) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(at);
const nextMonth = (now: number) => {
  const d = new Date(now);
  return new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" }).format(new Date(d.getFullYear(), d.getMonth() + 1, 1));
};

export function liveMessage(r: Exclude<LiveRead, { ok: true }>, now = Date.now()): string {
  switch (r.code) {
    case "daily_limit":
      return `You’ve used today’s 5 chart reads. You can read another after ${time(r.retryAt ?? now)}, or try a sample below.`;
    case "monthly_cap":
      return `ChartReader has reached this month’s reading limit, so new charts can’t be read until ${nextMonth(now)}. You can still try a sample below.`;
    case "timeout":
      return "Reading this chart took too long. Please try again, or upload a simpler chart.";
    case "read_failed":
      return "ChartReader couldn’t finish reading this chart. Please try again, or upload a clearer chart.";
    case "invalid":
      return "That image can’t be read. Upload a PNG, JPEG, WebP, or HEIC screenshot or photo of a chart.";
    case "unavailable":
    case "off":
    default:
      return "ChartReader can’t read charts right now. Please try again in a few minutes.";
  }
}

// The paste screen's privacy line (Adi, 2026-11-28): a caption under the drop box, shown only when
// the server reads for real (Flow.tsx).
export const PRIVACY_NOTE = "Charts you add are sent to Anthropic’s Claude to be read. ChartReader doesn’t store them.";
