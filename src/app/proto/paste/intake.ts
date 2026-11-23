// PROTOTYPE (2026-11-23): what /proto/paste accepts, and what it says when it can't.
// The read (src/lib/read/readChart.ts) takes JPEG, PNG, WebP and GIF only. SVG is let through
// here because the ferry sample is one; a real build would rasterize it first. HEIC (an
// iPhone photo dropped from Finder), TIFF and BMP are images the read can't take. Errors have
// no color: ink words after AlertIcon (DESIGN.md). Delete src/app/proto with the prototype.

export const READABLE = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];

// What the Choose file picker offers: the four types the read takes (no SVG).
export const ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

// The read's limits are the Claude API's (platform.claude.com/docs/en/build-with-claude/vision,
// read 2026-11-23): 10 MB per image base64-encoded on the Claude API, and 8000 × 8000 px. Base64
// is 4/3 the file, so a file can be about 7.5 MB; 7 MB leaves room whichever megabyte the
// docs mean. There's no read route yet (src/app has no API), so nothing else sets a limit; a
// host's own request limit could be lower (gaps).
export const MAX_BYTES = 7_000_000;
export const MAX_SIDE = 8000;
export const FORMATS = "PNG, JPEG, WebP or GIF, up to 7 MB";

const mb = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/** After decoding: the pixel limit, which a file's type and size can't tell. */
export function judgeSize(size: { width: number; height: number }): string | null {
  const side = Math.max(size.width, size.height);
  if (side <= MAX_SIDE) return null;
  return `That image is ${side.toLocaleString("en-US")} px ${size.width >= size.height ? "wide" : "tall"}. The most ChartReader can read is 8,000 px a side: take a screenshot of just the chart.`;
}

const TEXT = "That’s text, not an image. Copy the chart itself, or take a screenshot of it.";
const EMPTY = "There’s nothing on the clipboard to read. Copy the chart first.";

export type Verdict = { ok: true; file: File } | { ok: false; message: string };

function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : "";
}

/** One file: readable, or the reason it isn't, in words that say what to do instead. */
export function judgeFile(file: File): Verdict {
  if (READABLE.includes(file.type) && file.size > MAX_BYTES)
    return { ok: false, message: `That image is ${mb(file.size)}. The most ChartReader can read is 7 MB: take a screenshot of just the chart, or save it smaller.` };
  if (READABLE.includes(file.type)) return { ok: true, file };
  const ext = extension(file.name);
  if (file.type === "application/pdf" || ext === "PDF")
    return { ok: false, message: "That’s a PDF, not an image. Take a screenshot of the one chart you need, then paste it." };
  if (/heic|heif/i.test(file.type) || ext === "HEIC" || ext === "HEIF")
    return { ok: false, message: "That’s a HEIC photo, which can’t be read yet. Take a screenshot of it, then paste that." };
  if (file.type.startsWith("image/"))
    return { ok: false, message: `That image type (${ext || file.type.slice(6).toUpperCase()}) can’t be read yet. Take a screenshot of it, then paste that.` };
  return {
    ok: false,
    message: `${ext ? `That’s a .${ext.toLowerCase()} file` : "That file isn’t an image"}${ext ? ", not an image" : ""}. Copy the chart itself, or take a screenshot of it.`,
  };
}

/** Several files (a drop): the first readable image wins; otherwise the first file's reason. */
export function judgeFiles(files: File[]): Verdict {
  const image = files.find((f) => READABLE.includes(f.type));
  if (image) return judgeFile(image);
  if (files.length) return judgeFile(files[0]);
  return { ok: false, message: EMPTY };
}

/** A paste event's clipboard. */
export function judgeClipboard(data: DataTransfer | null): Verdict {
  if (!data) return { ok: false, message: EMPTY };
  const files = [...data.files];
  if (files.length) return judgeFiles(files);
  if (data.types.includes("text/plain") || data.types.includes("text/html")) return { ok: false, message: TEXT };
  return { ok: false, message: EMPTY };
}

/** While dragging: what can be told before the drop. Chrome and Firefox expose each item's
 *  type during the drag; Safari only says "Files", so there it's "unknown" until the drop. */
export function judgeDrag(data: DataTransfer | null): "image" | "not-image" | "unknown" | "none" {
  if (!data || !data.types.includes("Files")) return "none";
  const types = [...data.items].filter((i) => i.kind === "file").map((i) => i.type);
  if (!types.length || types.every((t) => t === "")) return "unknown";
  return types.some((t) => READABLE.includes(t)) ? "image" : "not-image";
}

/** The Paste button and the Slot frame on a phone: the async clipboard. iOS Safari shows its
 *  own "Paste" bubble first (one more tap); Chrome asks for permission once. */
export async function readClipboard(): Promise<Verdict> {
  if (!navigator.clipboard?.read)
    return { ok: false, message: "This browser can’t paste from a button. Use its own Paste instead." };
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const type = item.types.find((t) => t.startsWith("image/"));
      if (type) {
        const blob = await item.getType(type);
        return judgeFile(new File([blob], "pasted", { type }));
      }
    }
    if (items.some((i) => i.types.includes("text/plain"))) return { ok: false, message: TEXT };
    return { ok: false, message: EMPTY };
  } catch {
    return { ok: false, message: "ChartReader wasn’t allowed to read the clipboard. Allow it, or paste another way." };
  }
}

/** An image file's pixel size, decoded before it's shown, so it never draws at the wrong size. */
export async function measure(src: string): Promise<{ width: number; height: number }> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return { width: img.naturalWidth || 560, height: img.naturalHeight || 400 };
}
