import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Reading } from "../src/lib/reading/contract";
import { WireEnvelopeSchema, fromWire } from "../src/lib/reading/schema";
import type { MessagesApi } from "../src/lib/read/api";
import { readChart } from "../src/lib/read/readChart";
import { REGION, axis, chartReading, question, toWire, trap } from "./fixtures";

const full: Reading = chartReading(
  {
    questions: [question({ about: { trap: "truncated_axis", axis: "y", seriesId: null }, affectsClaimIds: ["c1"] })],
    claims: [
      {
        id: "c1",
        text: "Closed at about 182.",
        basis: "read",
        value: { number: 182, unit: "USD" },
        evidence: [{ kind: "point", region: REGION, label: null }],
        dependsOnQuestionIds: ["q1"],
        status: "unconfirmed",
        assumption: "assumed the axis starts at 160",
      },
      {
        id: "c2",
        text: "No cause is shown.",
        basis: "interpretation",
        value: null,
        evidence: [],
        dependsOnQuestionIds: [],
        status: "clear",
        assumption: null,
      },
    ],
    limits: [
      { id: "l1", text: "Axis start is assumed.", kind: "assumption", trap: "truncated_axis", questionId: "q1" },
      { id: "l2", text: "Can't show cause.", kind: "causation", trap: null, questionId: null },
    ],
  },
  {
    axes: [axis({ id: "x", scale: "time" }), axis({ id: "y", min: 160, max: 240 })],
    series: [
      { id: "s1", name: "Close", color: "blue", axis: "y" },
      { id: "s2", name: null, color: null, axis: "y" },
    ],
    traps: [
      trap({ type: "truncated_axis", axis: "y", status: "asked", questionId: "q1" }),
      trap({ type: "truncated_axis", axis: "y", truncation: "clipped_values" }),
      trap({ type: "missing_axis_or_units" }),
    ],
  },
);

const others: Reading[] = [
  { path: "cant_read_reliably", reasons: ["legend_missing"], message: "The legend is cropped off.", chart: null, claims: [], limits: [] },
  { path: "crop_to_single_chart", message: "Crop to one chart." },
  { path: "not_supported", detectedType: "map", message: "Not supported yet.", supported: ["line", "bar", "area", "donut", "histogram", "scatter"] },
];

test("every path survives the round trip through the wire shape", () => {
  for (const reading of [full, ...others]) {
    const wire = WireEnvelopeSchema.parse({ reading: toWire(reading) }).reading;
    assert.deepEqual(fromWire(wire), { reading, problems: [] });
  }
});

test("a read with no chart can't be mapped", () => {
  const wire = { ...toWire(full), chart: null };
  assert.deepEqual(fromWire(wire), { reading: null, problems: ["path is read but chart is null"] });
});

test("content the chosen path can't carry is reported, not dropped silently", () => {
  const fullWire = toWire(full);
  const crop = { ...fullWire, path: "crop_to_single_chart" as const, message: "Crop to one chart." };
  assert.deepEqual(fromWire(crop).problems, [
    "crop_to_single_chart can't carry a chart (1 given)",
    "crop_to_single_chart can't carry questions (1 given)",
    "crop_to_single_chart can't carry claims (2 given)",
    "crop_to_single_chart can't carry limits (2 given)",
  ]);
  const cantRead = { ...fullWire, path: "cant_read_reliably" as const, reasons: ["too_blurry" as const] };
  assert.deepEqual(fromWire(cantRead).problems, ["cant_read_reliably can't carry questions (1 given)"]);
});

test("the wire schema stays inside the structured-output complexity limits", () => {
  const json = JSON.stringify(betaZodOutputFormat(WireEnvelopeSchema).schema);
  assert.doesNotMatch(json, /"(minimum|maximum|exclusiveMinimum|exclusiveMaximum|minItems|maxItems|oneOf)"/);
  // The API allows at most 16 union-typed parameters (anyOf or a type array such
  // as ["number", "null"]). Only the chart and four numbers are nullable.
  const unions = (json.match(/"anyOf"/g)?.length ?? 0) + (json.match(/"type":\[/g)?.length ?? 0);
  assert.equal(unions, 5);
  // Every property is required: optional parameters count toward a limit of 24.
  const schema = betaZodOutputFormat(WireEnvelopeSchema).schema;
  const optional: string[] = [];
  const walk = (node: unknown, where: string): void => {
    if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${where}[${i}]`));
    if (!node || typeof node !== "object") return;
    const o = node as { properties?: Record<string, unknown>; required?: string[] };
    if (o.properties) {
      for (const key of Object.keys(o.properties)) {
        if (!o.required?.includes(key)) optional.push(`${where}.${key}`);
      }
    }
    for (const [k, v] of Object.entries(node)) walk(v, `${where}.${k}`);
  };
  walk(schema, "$");
  assert.deepEqual(optional, []);
});

function fakeRead(body: unknown): MessagesApi {
  const message = {
    model: "claude-opus-5-5",
    stop_reason: "end_turn",
    stop_details: null,
    usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
    content: [{ type: "text", text: JSON.stringify(body) }],
  } as unknown as BetaMessage;
  return { send: async () => message, countTokens: async () => 0 };
}

const image = { data: Buffer.from(""), mediaType: "image/png" as const };

test("readChart maps a wire response to a contract reading", async () => {
  const outcome = await readChart(fakeRead({ reading: toWire(full) }), image);
  assert.ok(outcome.ok);
  assert.deepEqual(outcome.reading, full);
});

test("readChart reports ranges and counts the wire schema no longer enforces", async () => {
  const wire = toWire(full);
  wire.questions = [1, 2, 3, 4].map((n) => ({
    ...wire.questions[0],
    id: `q${n}`,
    spotlight: { x: 0.9, y: 0.1, width: 0.5, height: 0.2 },
    choices: [{ id: "a", label: "Only one" }],
    bestGuessChoiceId: "a",
    affectsClaimIds: [],
  }));
  wire.claims = wire.claims.map((c) => ({ ...c, dependsOnQuestionIds: [] }));
  wire.limits = wire.limits.map((l) => ({ ...l, questionId: "" }));
  wire.chart!.traps = wire.chart!.traps.map((t) => ({ ...t, status: "stated" as const, questionId: "" }));
  const outcome = await readChart(fakeRead({ reading: wire }), image);
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  const detail = outcome.failure.detail;
  assert.match(detail, /4 questions; the cap is 3/);
  assert.match(detail, /question q1: needs 2 to 4 choices/);
  assert.match(detail, /question q1 spotlight: region is outside the image/);
});

test("readChart reports stray content as a contract violation and keeps the reading", async () => {
  const wire = { ...toWire(full), path: "crop_to_single_chart" as const, message: "Crop to one chart." };
  const outcome = await readChart(fakeRead({ reading: wire }), image);
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  assert.deepEqual(outcome.failure.reading, { path: "crop_to_single_chart", message: "Crop to one chart." });
});
