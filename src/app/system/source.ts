// What /system shows, read from the source at build time, so the page can't drift from it: the
// type roles, spacing, radii and widths in src/app/globals.css, with each token's own comment,
// and DESIGN.md's principles. Colors come from src/lib/color/palette.ts (ColorSection).
import { readFileSync } from "node:fs";
import path from "node:path";

// Build-time only (the page is static), so the file read is kept out of output tracing.
const read = (file: string) => readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

/** Plain text from a comment or a Markdown line: no comment marks, emphasis, code ticks or link targets. */
const plain = (s: string) =>
  s
    .replace(/\/\*|\*\//g, "")
    .replace(/^\s*\*\s?/gm, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

export type TypeRole = { name: string; size: string; lineHeight: string; tracking: string; weight: string; note: string };

/** Every text role in globals.css (--text-<name> and its line height, tracking and weight), with its comment. */
export function typeRoles(): TypeRole[] {
  const css = read("src/app/globals.css");
  const roles: TypeRole[] = [];
  let comment = "";
  const lines = css.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("/*")) {
      let block = line;
      while (!block.includes("*/") && i + 1 < lines.length) block += "\n" + lines[++i];
      comment = plain(block);
      continue;
    }
    const m = line.match(/^\s*--text-([a-z-]+):\s*([^;]+);/);
    if (!m || m[1].includes("--") || m[2].trim() === "initial") continue;
    const name = m[1];
    const prop = (p: string) => css.match(new RegExp(`--text-${name}--${p}:\\s*([^;]+);`))?.[1].trim() ?? "";
    roles.push({ name, size: m[2].trim(), lineHeight: prop("line-height"), tracking: prop("letter-spacing"), weight: prop("font-weight"), note: comment });
    comment = "";
  }
  return roles;
}

export type Token = { name: string; value: string; note: string };

/** Tokens of one kind (spacing, radius, container) as first set in globals.css, with their line comment. */
export function tokens(kind: "spacing" | "radius" | "container"): Token[] {
  const css = read("src/app/globals.css");
  const seen = new Set<string>();
  const out: Token[] = [];
  for (const m of css.matchAll(new RegExp(`^[ \\t]*--${kind}-([a-z0-9\\\\.-]+):[ \\t]*([^;]+);[ \\t]*(?:/\\*([\\s\\S]*?)\\*/)?`, "gm"))) {
    const name = m[1].replace(/\\/g, "");
    // A CANDIDATE token is a workbench trial, not part of the system yet.
    if (name === "*" || seen.has(name) || m[2].trim() === "initial" || (m[3] ?? "").includes("CANDIDATE")) continue;
    seen.add(name);
    out.push({ name, value: m[2].trim().replace(/\\/g, ""), note: plain(m[3] ?? "") });
  }
  return out;
}

/** DESIGN.md's numbered principles: the bold lead and the rest of the paragraph. */
export function principles(): { title: string; body: string }[] {
  const md = read("DESIGN.md");
  const section = md.split("## Principles")[1]?.split("\n## ")[0] ?? "";
  return [...section.matchAll(/^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$/gm)].map((m) => ({ title: plain(m[1]).replace(/[.,]$/, ""), body: plain(m[2]) }));
}
