// The live read's image check, on the server (docs/decisions/reading.md, "The read is real"). The
// paste screen checks the same things first (src/app/proto/paste/intake.ts), but a request can
// come from anywhere, so the server checks the bytes themselves: the type from the file's own
// signature (not its name or the Content-Type it claims), its size, and its dimensions from its
// header, without decoding it.
import type { ImageMediaType } from "../readChart";

/** The read takes at most this many bytes (intake.ts's 7 MB). */
export const MAX_BYTES = 7_000_000;
/** Neither side longer than this many pixels (intake.ts's 8,000). */
export const MAX_SIDE = 8000;

export type ImageCheck =
  | { ok: true; mediaType: ImageMediaType; width: number; height: number }
  | { ok: false; problem: "not_an_image" | "too_big" | "too_large" | "unreadable_size" };

function sniff(b: Uint8Array): ImageMediaType | null {
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 6 && String.fromCharCode(...b.slice(0, 6)).match(/^GIF8[79]a$/)) return "image/gif";
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u16le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8);
const u24le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);

/** Width and height from the header, or null when it can't be found. */
export function dimensions(b: Uint8Array, type: ImageMediaType): { width: number; height: number } | null {
  if (type === "image/png") {
    // IHDR is the first chunk: width and height at bytes 16 and 20.
    return b.length >= 24 ? { width: u32be(b, 16), height: u32be(b, 20) } : null;
  }
  if (type === "image/gif") {
    return b.length >= 10 ? { width: u16le(b, 6), height: u16le(b, 8) } : null;
  }
  if (type === "image/webp") {
    const chunk = String.fromCharCode(...b.slice(12, 16));
    if (chunk === "VP8X" && b.length >= 30) return { width: u24le(b, 24) + 1, height: u24le(b, 27) + 1 };
    if (chunk === "VP8 " && b.length >= 30) return { width: u16le(b, 26) & 0x3fff, height: u16le(b, 28) & 0x3fff };
    if (chunk === "VP8L" && b.length >= 25) {
      const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }
  // JPEG: walk the segments to the first start-of-frame marker.
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++;
      continue;
    }
    const length = u16be(b, i + 2);
    const sof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (sof) return { height: u16be(b, i + 5), width: u16be(b, i + 7) };
    i += 2 + length;
  }
  return null;
}

/** Whether these bytes are one image the read takes, and its type and size. */
export function checkImage(b: Uint8Array): ImageCheck {
  const mediaType = sniff(b);
  if (!mediaType) return { ok: false, problem: "not_an_image" };
  if (b.length > MAX_BYTES) return { ok: false, problem: "too_big" };
  const size = dimensions(b, mediaType);
  if (!size || size.width < 1 || size.height < 1) return { ok: false, problem: "unreadable_size" };
  if (size.width > MAX_SIDE || size.height > MAX_SIDE) return { ok: false, problem: "too_large" };
  return { ok: true, mediaType, ...size };
}
