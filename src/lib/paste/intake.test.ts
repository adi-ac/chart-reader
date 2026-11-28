// What the paste screen takes (intake.ts): HEIC and HEIF are accepted for conversion (heic.ts) since
// 2026-11-26, by type or, where the system gives none, by name; a PDF is still refused; the
// picker offers both MIME types and extensions; the formats line is Adi's wording.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACCEPT, FORMATS, PDF, isHeic, judgeFile, judgeFiles } from "./intake";

const file = (name: string, type: string, size = 1000) => new File([new Uint8Array(size)], name, { type });

test("a HEIC or HEIF is accepted, by type or by name", () => {
  for (const f of [file("IMG_1.HEIC", "image/heic"), file("IMG_2.heif", "image/heif"), file("IMG_3.HEIC", ""), file("photo.heic", "application/octet-stream")]) {
    assert.ok(isHeic(f), f.name);
    assert.deepEqual(judgeFile(f), { ok: true, file: f });
  }
});

test("a HEIC over 7 MB is still accepted: the limit applies to the converted JPEG", () => {
  assert.equal(judgeFile(file("big.heic", "image/heic", 9_000_000)).ok, true);
});

test("a drop picks a HEIC over a PDF", () => {
  const heic = file("IMG.HEIC", "");
  assert.deepEqual(judgeFiles([file("deck.pdf", "application/pdf"), heic]), { ok: true, file: heic });
});

test("a PDF is still refused with Adi's message", () => {
  assert.deepEqual(judgeFile(file("deck.pdf", "application/pdf")), { ok: false, message: PDF });
});

test("the picker offers every taken type as a MIME type and an extension", () => {
  const parts = ACCEPT.split(",");
  for (const t of ["image/png", "image/jpeg", "image/webp", "image/gif", "image/heic", "image/heif"]) assert.ok(parts.includes(t), t);
  for (const e of [".png", ".jpg", ".jpeg", ".webp", ".gif", ".heic", ".heif"]) assert.ok(parts.includes(e), e);
  assert.ok(!parts.includes("image/svg+xml"));
});

test("the formats line is Adi's wording", () => {
  assert.equal(FORMATS, "PNG, JPEG, WebP, or HEIC, up to 7 MB");
});
