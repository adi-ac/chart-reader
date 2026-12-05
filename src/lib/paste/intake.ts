// What the paste screen accepts, and what it says when it can't.
// The read (src/lib/read/readChart.ts) takes JPEG, PNG, WebP and GIF only. SVG is let through
// here (the workbench's ferry is one) and drawn to a PNG before a real read (live.ts). HEIC and HEIF (an
// iPhone's photos) are accepted since 2026-11-26 (Adi) and made into a JPEG in the browser
// before the read (heic.ts). TIFF and BMP are images the read can't take. A refusal is in the
// error red, words after AlertIcon (DESIGN.md, 2026-11-26).

export const READABLE = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];

// What the Choose file picker offers: the four types the read takes and HEIC/HEIF (converted),
// no SVG. Both the MIME types and the extensions, since some platforms honor one and not the
// other (Adi, 2026-11-26); so the device's file browser greys out a PDF or a CSV where it can.
// Where it can't (or "All files" is picked), judgeFile's refusals still say what to do.
export const ACCEPT = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".heic",
  ".heif",
].join(",");

// The read's limits are the Claude API's (platform.claude.com/docs/en/build-with-claude/vision,
// read 2026-11-23): 10 MB per image base64-encoded on the Claude API, and 8000 × 8000 px. Base64
// is 4/3 the file, so a file can be about 7.5 MB; 7 MB leaves room whichever megabyte the
// docs mean. The read route (src/app/api/read, 2026-11-27) checks the same limits again;
// before it uploads, live.ts shrinks the image to the model's own most (2576 px on the long side,
// 3.75 megapixels), which keeps it under Vercel's 4.5 MB request limit.
export const MAX_BYTES = 7_000_000;
export const MAX_SIDE = 8000;
// GIF is still taken, just not listed (Adi, 2026-11-26). 7 MB is the converted JPEG's limit for a
// HEIC, which heic.ts keeps it under.
export const FORMATS = "PNG, JPEG, WebP, or HEIC, up to 7 MB";

const mb = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/** After decoding: the pixel limit, which a file's type and size can't tell. */
export function judgeSize(size: { width: number; height: number }): string | null {
  const side = Math.max(size.width, size.height);
  if (side <= MAX_SIDE) return null;
  return `That image is ${side.toLocaleString("en-US")} px ${size.width >= size.height ? "wide" : "tall"}. The most ChartReader can read is 8,000 px a side: take a screenshot of just the chart.`;
}

const TEXT = "That’s text, not an image. Copy the chart itself, or take a screenshot of it.";
// Adi, 2026-11-26: the second sentence was "Take a screenshot of the one chart you need, then
// paste it." Exported for the panel's frozen Rejected state (Flow.tsx).
export const PDF = "That’s a PDF, not an image. Upload a screenshot or photo of a chart.";
const EMPTY = "There’s nothing on the clipboard to read. Copy the chart first.";
// When a HEIC or HEIF can't be made into a JPEG (heic.ts), in the PDF message's style.
export const HEIC_FAILED = "That HEIC photo couldn’t be opened. Upload a screenshot or photo of a chart.";

const HEIC_TYPES = ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"];
/** A HEIC or HEIF photo, by its type or, where the system gives none (Finder), its name. */
export function isHeic(file: File) {
  const ext = extension(file.name);
  return HEIC_TYPES.includes(file.type) || ext === "HEIC" || ext === "HEIF";
}

export type Verdict = { ok: true; file: File } | { ok: false; message: string };

function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : "";
}

/** One file: readable, or the reason it isn't, in words that say what to do instead. */
export function judgeFile(file: File): Verdict {
  // A HEIC is converted first (heic.ts); the 7 MB and 8000 px limits apply to the JPEG.
  if (isHeic(file)) return { ok: true, file };
  if (READABLE.includes(file.type) && file.size > MAX_BYTES)
    return { ok: false, message: `That image is ${mb(file.size)}. The most ChartReader can read is 7 MB: take a screenshot of just the chart, or save it smaller.` };
  if (READABLE.includes(file.type)) return { ok: true, file };
  const ext = extension(file.name);
  if (file.type === "application/pdf" || ext === "PDF")
    return { ok: false, message: PDF };
  if (file.type.startsWith("image/"))
    return { ok: false, message: `That image type (${ext || file.type.slice(6).toUpperCase()}) can’t be read yet. Take a screenshot of it, then paste that.` };
  return {
    ok: false,
    message: `${ext ? `That’s a .${ext.toLowerCase()} file` : "That file isn’t an image"}${ext ? ", not an image" : ""}. Copy the chart itself, or take a screenshot of it.`,
  };
}

/** Several files (a drop): the first readable image wins; otherwise the first file's reason. */
export function judgeFiles(files: File[]): Verdict {
  const image = files.find((f) => READABLE.includes(f.type) || isHeic(f));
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
  return types.some((t) => READABLE.includes(t) || HEIC_TYPES.includes(t)) ? "image" : "not-image";
}

/**
 * Whether a chart image has a light or a dark background (2026-12-05): the median brightness of
 * a ring round its edges, where a chart's background shows, drawn small on a canvas. Dark when
 * that's under 18% luminance (about L 0.56). The reading's chart area then takes that theme, so its
 * marks and band read against the chart's own background (ChartFigure). Light if it can't tell.
 */
export async function measureTone(src: string): Promise<"light" | "dark"> {
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const w = 64;
    const h = Math.max(1, Math.round((w * (img.naturalHeight || 1)) / (img.naturalWidth || 1)));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return "light";
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    const lin = (c: number) => (c <= 10 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
    const ring = Math.max(1, Math.round(w * 0.05));
    const ys: number[] = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (x >= ring && x < w - ring && y >= ring && y < h - ring) continue;
        const i = (y * w + x) * 4;
        if (data[i + 3] < 128) continue; // transparent: the page shows there, not the chart
        ys.push(0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2]));
      }
    if (!ys.length) return "light";
    ys.sort((a, b) => a - b);
    return ys[Math.floor(ys.length / 2)] < 0.18 ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** An image file's pixel size, decoded before it's shown, so it never draws at the wrong size. */
export async function measure(src: string): Promise<{ width: number; height: number }> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return { width: img.naturalWidth || 560, height: img.naturalHeight || 400 };
}
