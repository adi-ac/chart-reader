import assert from "node:assert/strict";
import { test } from "node:test";
import { checkString, lintCss, lintTs } from "./design-lint";

const flags = (s: string) => checkString(s).length > 0;

test("bans what DESIGN.md bans in a class list", () => {
  for (const bad of [
    "p-[20px]",
    "min-[900px]:grid-cols-2",
    "[&_button]:px-4",
    "text-[15px]",
    "dark:bg-page",
    "rounded-full",
    "font-bold",
    "hover:font-medium",
    "leading-tight",
    "tracking-wide",
    "border-2",
    "italic",
    "uppercase",
    "bg-ink/10",
    "hover:text-primary/70",
    "!bg-ink/5",
  ])
    assert.ok(flags(`flex ${bad} gap-stack`), bad);
});

test("allows the tokens and patterns the components use", () => {
  for (const ok of [
    "inline-flex h-control rounded-button px-control-x text-button",
    "data-[preview=hover]:bg-primary-hover enabled:active:scale-98",
    "focus-visible:outline-offset-(--focus-ring-offset-chart-mark) focus-visible:ring-(length:--focus-ring-offset-chart-mark)",
    "absolute -translate-x-1/2 -translate-y-1/2 opacity-35",
    "before:-inset-x-highlight rounded-mark-limit aria-invalid:border-ink",
  ])
    assert.equal(checkString(ok).length, 0, ok);
});

test("leaves copy alone unless it holds a raw value", () => {
  assert.equal(checkString("Bar chart titled City ferry: riders and fares, 2019 to 2025.").length, 0);
  assert.equal(checkString("Is the theme dark: or light?").length, 0);
  assert.equal(checkString("#question-2").length, 0);
});

test("bans raw colors and px in any string", () => {
  assert.ok(flags("#FAFAFA"));
  assert.ok(flags("oklch(0.5 0.1 249)"));
  assert.ok(flags("rgb(0 0 0)"));
  assert.ok(flags("12px"));
  assert.ok(flags("(min-width: 600px) 560px, 100vw"));
});

test("reads strings, not comments, and honors an allow with a reason", () => {
  assert.equal(lintTs("a.tsx", `// a #181818 edge, 24px tall\nconst c = "flex";`).length, 0);
  assert.ok(lintTs("a.tsx", `const c = "p-[3px]";`).length > 0);
  assert.equal(lintTs("a.tsx", `// design-lint-allow: srcset needs pixels\nconst s = "560px";`).length, 0);
  assert.equal(lintTs("a.tsx", `// design-lint-allow:\nconst s = "560px";`).length, 1);
});

test("CSS: token definitions and the generated block pass, everything else is checked", () => {
  const css = [
    "@theme {",
    "  --radius-tag: 6px;",
    "}",
    "/* BEGIN color tokens: generated */",
    ".x { color: oklch(0.5 0 0); }",
    "/* END color tokens */",
    ".y { padding: 4px; }",
    "/* 44px in a comment */",
  ].join("\n");
  const problems = lintCss("src/app/globals.css", css);
  assert.deepEqual(
    problems.map((p) => p.line),
    [7],
  );
  assert.equal(lintCss("src/app/other.css", "--x: 4px;").length, 1);
});
