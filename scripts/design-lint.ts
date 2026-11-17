// The design lint: fails on what DESIGN.md bans, so a hard-coded value can't slip into
// src/. Run by `npm run lint` after ESLint.
//
// In .ts/.tsx files it reads string literals and template text (never comments):
// - class lists: bracketed arbitrary values and variants (p-[20px], min-[900px]:,
//   [&_button]:), dark: variants, rounded-full, font-bold and the other weight keywords,
//   leading-*, tracking-*, border-2 and other border widths, italic, uppercase, and
//   opacity-modified colors (bg-ink/10). data-[…] and aria-[…] state variants are allowed:
//   they select a state and set no value.
// - any string: hex colors, color functions (rgb(), hsl(), oklch() …) and raw px values.
// In CSS it checks every declaration that isn't a token definition (a --custom-property)
// for the same values, and skips the generated color block.
//
// src/lib/color/ is the palette source and its math, so it's not checked.
//
// A line that genuinely needs a raw value carries a reason on it or on the line above:
//   // design-lint-allow: next/image needs pixel widths for srcset
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

export type Problem = { file: string; line: number; message: string };

const ALLOW = /design-lint-allow:\s*\S/;
const SKIP_DIRS = [path.join("src", "lib", "color")];
const BEGIN = "/* BEGIN color tokens";
const END = "/* END color tokens */";

// ---- Values: banned in any string and in CSS outside token definitions ----

const VALUE_RULES: [RegExp, string][] = [
  [/(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i, "hex color: use a color token"],
  [/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i, "color function: use a color token"],
  [/(?<![\w.-])\d*\.?\d+px\b/, "raw px value: use a spacing, size, width or type token"],
];

export function checkValues(text: string): string[] {
  return VALUE_RULES.filter(([re]) => re.test(text)).map(([, message]) => message);
}

// ---- Class lists ----

// Split on ":" outside brackets and parentheses: "data-[a=b]:ring-(length:--x)" → 2 parts.
function splitVariants(token: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) {
      parts.push(token.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(token.slice(start));
  return parts;
}

const WEIGHTS = "thin|extralight|light|normal|medium|semibold|bold|extrabold|black";
const COLOR_UTILS =
  "bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|inset-ring|from|via|to";

const UTILITY_RULES: [RegExp, string][] = [
  [/\[/, "bracketed arbitrary value: use a token"],
  [/^rounded(?:-[a-z]{1,2})?-full$/, "rounded-full: use a role radius (rounded-button, rounded-chip …)"],
  [new RegExp(`^font-(?:${WEIGHTS})$`), "font weight utility: the text-* role sets the weight"],
  [/^leading-/, "leading-*: the text-* role sets the line height"],
  [/^tracking-/, "tracking-*: the text-* role sets the tracking"],
  [/^border(?:-[trblxyse])?-\d+$/, "border width: there are no borders besides the components' own"],
  [/^italic$/, "italic: no italic files are loaded, so it draws upright text"],
  [/^uppercase$/, "uppercase: only the overline utility uppercases"],
  [new RegExp(`^(?:${COLOR_UTILS})-[a-z][a-z0-9-]*\\/\\d+$`), "opacity-modified color: it makes a color the contrast test never checked"],
];

export function checkClassToken(token: string): string[] {
  const parts = splitVariants(token);
  const utility = parts.pop()!.replace(/^!|!$/g, "").replace(/^-/, "");
  const problems: string[] = [];
  for (const variant of parts) {
    if (variant === "dark") problems.push("dark: variant: tokens remap themselves, and dark: ignores data-theme");
    else if (variant.includes("[") && !/^(?:group-|peer-)?(?:data|aria)-\[[^\]]+\]$/.test(variant))
      problems.push("bracketed arbitrary variant: use a token or a component");
  }
  for (const [re, message] of UTILITY_RULES) if (re.test(utility)) problems.push(message);
  return problems;
}

// Treat a string as a class list only when it reads like one: every token in class
// syntax (capitals only inside brackets), and at least one with a "-" or ":". That keeps
// copy such as alt text out of the class checks.
const CLASS_TOKEN = /^[a-z0-9!@*&_:/.()=%#>,+-]+$/;
export function looksLikeClassList(text: string): boolean {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const bare = tokens.map((t) => t.replace(/\[[^\]]*\]/g, "x"));
  return bare.every((t) => CLASS_TOKEN.test(t)) && bare.some((t) => /[-:]/.test(t));
}

export function checkString(text: string): string[] {
  const problems = checkValues(text);
  if (looksLikeClassList(text))
    for (const token of text.trim().split(/\s+/))
      for (const message of checkClassToken(token)) problems.push(`${message} ("${token}")`);
  return problems;
}

// ---- Files ----

function allowed(lines: string[], line: number) {
  return ALLOW.test(lines[line - 1] ?? "") || ALLOW.test(lines[line - 2] ?? "");
}

export function lintTs(file: string, source: string): Problem[] {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = source.split("\n");
  const problems: Problem[] = [];
  const visit = (node: ts.Node) => {
    let text: string | undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) text = node.text;
    else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) text = node.text;
    if (text !== undefined && !ts.isImportDeclaration(node.parent) && !ts.isExportDeclaration(node.parent)) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      if (!allowed(lines, line)) for (const message of checkString(text)) problems.push({ file, line, message });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return problems;
}

export function lintCss(file: string, source: string): Problem[] {
  const lines = source.split("\n");
  // Blank out the generated color block and every comment, keeping line numbers.
  const keepLines = (s: string) => s.replace(/[^\n]/g, " ");
  let body = source;
  const b = body.indexOf(BEGIN);
  const e = body.indexOf(END);
  if (b !== -1 && e > b) body = body.slice(0, b) + keepLines(body.slice(b, e + END.length)) + body.slice(e + END.length);
  body = body.replace(/\/\*[\s\S]*?\*\//g, keepLines);
  const problems: Problem[] = [];
  body.split("\n").forEach((text, i) => {
    const line = i + 1;
    // Token definitions are where raw values live, and only globals.css may hold them.
    if (/^\s*--[\w\\.-]+\s*:/.test(text) && path.basename(file) === "globals.css") return;
    if (allowed(lines, line)) return;
    for (const message of checkValues(text)) problems.push({ file, line, message });
  });
  return problems;
}

function walk(dir: string, out: string[] = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.includes(p)) walk(p, out);
    } else if (/\.(tsx?|css)$/.test(entry.name)) out.push(p);
  }
  return out;
}

export function lintTree(root = "src"): Problem[] {
  return walk(root).flatMap((file) => {
    const source = fs.readFileSync(file, "utf8");
    return file.endsWith(".css") ? lintCss(file, source) : lintTs(file, source);
  });
}

if (import.meta.url === `file://${path.resolve(process.argv[1] ?? "")}`) {
  const problems = lintTree();
  for (const p of problems) console.error(`${p.file}:${p.line}  ${p.message}`);
  if (problems.length > 0) {
    console.error(`\ndesign lint: ${problems.length} problem${problems.length === 1 ? "" : "s"}. The rules are in DESIGN.md.`);
    process.exit(1);
  }
  console.log("design lint: no problems");
}
