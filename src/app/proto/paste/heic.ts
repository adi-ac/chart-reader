// PROTOTYPE (2026-11-26): a HEIC or HEIF photo (an iPhone's default) made into a JPEG the read
// can take (Adi). The read takes JPEG, PNG, WebP and GIF only (intake.ts), so the conversion runs
// in the browser, under the reading loader, before the image is read.
//
// 1. The browser's own decoder first: Safari decodes HEIC (createImageBitmap, or an <img>).
// 2. If it can't, heic-to (libheif compiled to WASM; npm heic-to 1.6.7, LGPL-3.0, 3.2 MB, about
//    790 KB gzipped), imported only here, when a HEIC arrives, so nobody else downloads it.
// 3. Drawn to a canvas and encoded as a JPEG inside the read's limits: at most 8000 px a side
//    (scaled down to fit, never up), then quality 0.92; over 7 MB, quality steps down (0.85,
//    0.75, 0.65); still over, the image shrinks by a fifth at a time until it fits.
//
// Delete src/app/proto with the prototype.
import { MAX_BYTES, MAX_SIDE } from "./intake";

type Drawable = { source: CanvasImageSource; width: number; height: number; close?: () => void };

async function decodeNatively(file: Blob): Promise<Drawable | null> {
  try {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    // Some browsers decode a HEIC in an <img> but not in createImageBitmap.
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth) return null;
    return { source: img, width: img.naturalWidth, height: img.naturalHeight };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function decodeWithWasm(file: Blob): Promise<Drawable> {
  const { heicTo } = await import("heic-to/next");
  const bitmap = await heicTo({ blob: file, type: "bitmap" });
  return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
}

function encode(img: Drawable, scale: number, quality: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("No 2D canvas"));
  // A JPEG has no transparency: a white ground, as the read would see it on a page.
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("JPEG encoding failed"))), "image/jpeg", quality),
  );
}

export type Converted = { file: File; decoder: "native" | "wasm"; scale: number; quality: number };

/** A HEIC or HEIF file as a JPEG the read can take, or a thrown error if it can't be decoded. */
export async function heicToJpeg(file: File): Promise<Converted> {
  let decoder: Converted["decoder"] = "native";
  let img = await decodeNatively(file);
  if (!img) {
    decoder = "wasm";
    img = await decodeWithWasm(file);
  }
  try {
    let scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    for (;;) {
      for (const quality of [0.92, 0.85, 0.75, 0.65]) {
        const blob = await encode(img, scale, quality);
        if (blob.size <= MAX_BYTES) {
          const name = file.name.replace(/\.(heic|heif)$/i, "") + ".jpg";
          return { file: new File([blob], name, { type: "image/jpeg" }), decoder, scale, quality };
        }
      }
      scale *= 0.8;
      if (Math.max(img.width, img.height) * scale < 100) throw new Error("Can't fit under 7 MB");
    }
  } finally {
    img.close?.();
  }
}
