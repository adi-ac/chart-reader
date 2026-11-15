import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Reading } from "../src/lib/reading/contract";
import {
  WireDetailsSchema,
  WireStructureSchema,
  combineWire,
  fromWire,
  needsDetails,
  splitWire,
  toWire,
  type WireReading,
} from "../src/lib/reading/schema";
import type { MessagesApi } from "../src/lib/read/api";
import { readChart } from "../src/lib/read/readChart";
import { REGION, axis, chartReading, question, trap } from "./fixtures";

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

test("every path survives the round trip through both calls' wire shapes", () => {
  for (const reading of [full, ...others]) {
    const { structure, details } = splitWire(toWire(reading));
    const parsed = combineWire(
      WireStructureSchema.parse(structure),
      needsDetails(structure.path) ? WireDetailsSchema.parse(details) : null,
    );
    assert.deepEqual(fromWire(parsed), { reading, problems: [] });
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

function optionalProperties(schema: unknown): string[] {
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
  return optional;
}

for (const [name, wireSchema, expectedUnions] of [
  // The chart is nullable, and so are an axis's min and max and a trap's axisStart.
  ["call 1", WireStructureSchema, 4],
  // A claim's valueNumber.
  ["call 2", WireDetailsSchema, 1],
] as const) {
  test(`the ${name} schema stays inside the structured-output complexity limits`, () => {
    const schema = betaZodOutputFormat(wireSchema).schema;
    const json = JSON.stringify(schema);
    assert.doesNotMatch(json, /"(minimum|maximum|exclusiveMinimum|exclusiveMaximum|minItems|maxItems|oneOf)"/);
    // At most 16 union-typed parameters per request: anyOf, or a type array such as ["number", "null"].
    const unions = (json.match(/"anyOf"/g)?.length ?? 0) + (json.match(/"type":\[/g)?.length ?? 0);
    assert.equal(unions, expectedUnions);
    // Every property is required: optional parameters count toward a limit of 24.
    assert.deepEqual(optionalProperties(schema), []);
  });
}

/** Answers call 1 and call 2 from one wire reading, and records which calls were made. */
function fakeRead(wire: WireReading) {
  const { structure, details } = splitWire(wire);
  const calls: string[] = [];
  const message = (body: unknown) =>
    ({
      model: "claude-opus-5-5",
      stop_reason: "end_turn",
      stop_details: null,
      usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
      content: [{ type: "text", text: JSON.stringify(body) }],
    }) as unknown as BetaMessage;
  const api: MessagesApi = {
    send: async (params) => {
      const call2 = JSON.stringify(params.messages).includes("Step 2 of 2");
      calls.push(call2 ? "call 2" : "call 1");
      return message(call2 ? details : structure);
    },
    countTokens: async () => 0,
  };
  return { api, calls };
}

const image = { data: Buffer.from(""), mediaType: "image/png" as const };

test("readChart combines both calls into a contract reading", async () => {
  const fake = fakeRead(toWire(full));
  const outcome = await readChart(fake.api, image);
  assert.ok(outcome.ok);
  assert.deepEqual(outcome.reading, full);
  assert.deepEqual(fake.calls, ["call 1", "call 2"]);
});

test("call 2 gets the image again, call 1's output, and the same cached prefix", async () => {
  const sent: Parameters<MessagesApi["send"]>[0][] = [];
  const { structure, details } = splitWire(toWire(full));
  const api: MessagesApi = {
    send: async (params) => {
      sent.push(params);
      const body = sent.length === 1 ? structure : details;
      return {
        model: "claude-opus-5-5",
        stop_reason: "end_turn",
        stop_details: null,
        usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
        content: [{ type: "text", text: JSON.stringify(body) }],
      } as unknown as BetaMessage;
    },
    countTokens: async () => 0,
  };
  await readChart(api, { data: Buffer.from("png bytes"), mediaType: "image/png" });

  const [first, second] = sent;
  assert.equal(first.system, second.system);
  const [image1, text1] = first.messages[0].content as { type: string; text?: string }[];
  const [image2, text2] = second.messages[0].content as { type: string; text?: string }[];
  assert.deepEqual(image1, image2);
  assert.deepEqual((image1 as { cache_control?: unknown }).cache_control, { type: "ephemeral" });
  assert.match(text1.text ?? "", /Step 1 of 2/);
  const step1 = /<step_1>\n([\s\S]*)\n<\/step_1>/.exec(text2.text ?? "")?.[1];
  assert.deepEqual(JSON.parse(step1 ?? "null"), structure);
  assert.notDeepEqual(first.output_config, second.output_config);
});

test("crop and not-supported readings skip call 2", async () => {
  for (const reading of others.filter((r) => r.path !== "cant_read_reliably")) {
    const fake = fakeRead(toWire(reading));
    const outcome = await readChart(fake.api, image);
    assert.ok(outcome.ok);
    assert.deepEqual(fake.calls, ["call 1"]);
    assert.equal(outcome.meta.calls.details, null);
  }
});

test("can't-read-reliably makes call 2, for what it could still read", async () => {
  const fake = fakeRead(toWire(others[0]));
  const outcome = await readChart(fake.api, image);
  assert.ok(outcome.ok);
  assert.deepEqual(fake.calls, ["call 1", "call 2"]);
});

test("a read whose call 1 has no chart fails without making call 2", async () => {
  const fake = fakeRead({ ...toWire(full), chart: null });
  const outcome = await readChart(fake.api, image);
  assert.ok(!outcome.ok && outcome.failure.kind === "parse_failed");
  assert.deepEqual(fake.calls, ["call 1"]);
});

test("a refusal in call 2 fails the read and keeps both calls' usage", async () => {
  const { structure } = splitWire(toWire(full));
  let n = 0;
  const api: MessagesApi = {
    send: async () =>
      ({
        model: "claude-opus-5-5",
        stop_reason: ++n === 1 ? "end_turn" : "refusal",
        stop_details: n === 1 ? null : { type: "refusal", category: "cyber", explanation: "" },
        usage: { input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
        content: [{ type: "text", text: n === 1 ? JSON.stringify(structure) : "" }],
      }) as unknown as BetaMessage,
    countTokens: async () => 0,
  };
  const seen: number[] = [];
  const outcome = await readChart(api, image, { onUsage: (u) => seen.push(u.inputTokens) });
  assert.ok(!outcome.ok && outcome.failure.kind === "refusal");
  assert.match(outcome.failure.detail, /^call 2: refused/);
  assert.equal(outcome.meta.usage.inputTokens, 20);
  assert.deepEqual(seen, [10, 10]);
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
  const outcome = await readChart(fakeRead(wire).api, image);
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  const detail = outcome.failure.detail;
  assert.match(detail, /4 questions; the cap is 3/);
  assert.match(detail, /question q1: needs 2 to 4 choices/);
  assert.match(detail, /question q1 spotlight: region is outside the image/);
});

test("readChart reports stray content as a contract violation and keeps the reading", async () => {
  const wire = { ...toWire(full), path: "crop_to_single_chart" as const, message: "Crop to one chart." };
  const outcome = await readChart(fakeRead(wire).api, image);
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  assert.match(outcome.failure.detail, /crop_to_single_chart can't carry a chart/);
  assert.deepEqual(outcome.failure.reading, { path: "crop_to_single_chart", message: "Crop to one chart." });
});

// Retry on a contract violation: the whole read, once.

/** Answers each attempt (call 1, then call 2 when needed) from the next reading in the list. */
function attempts(...wires: WireReading[]) {
  let attempt = -1;
  let calls = 0;
  const api: MessagesApi = {
    send: async (params) => {
      calls++;
      const call2 = JSON.stringify(params.messages).includes("Step 2 of 2");
      if (!call2) attempt++;
      const { structure, details } = splitWire(wires[Math.min(attempt, wires.length - 1)]);
      return {
        model: "claude-opus-5-5",
        stop_reason: "end_turn",
        stop_details: null,
        usage: { input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
        content: [{ type: "text", text: JSON.stringify(call2 ? details : structure) }],
      } as unknown as BetaMessage;
    },
    countTokens: async () => 0,
  };
  return { api, calls: () => calls };
}

/** The holdout combo failure: a trap's evidence region outside the image. */
function outsideImage(): WireReading {
  const wire = toWire(full);
  wire.chart!.traps = wire.chart!.traps.map((t, i) =>
    i === 0 ? { ...t, evidence: [{ x: 0.9, y: 0.2, width: 0.3, height: 0.1 }] } : t,
  );
  return wire;
}

test("a contract violation retries the whole read once; a valid retry is the outcome", async () => {
  const fake = attempts(outsideImage(), toWire(full));
  const seen: number[] = [];
  const outcome = await readChart(fake.api, image, { onUsage: (u) => seen.push(u.inputTokens) });
  assert.ok(outcome.ok);
  assert.deepEqual(outcome.reading, full);
  assert.equal(fake.calls(), 4);
  assert.deepEqual(seen, [10, 10, 10, 10]);
  assert.equal(outcome.meta.usage.inputTokens, 40);
  assert.deepEqual(outcome.meta.retry, {
    firstFailure: "chart.traps[0]: region is outside the image (0 to 1)",
    firstAttemptUsage: { inputTokens: 20, outputTokens: 10, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 },
  });
});

test("two contract violations fail exactly as a single one does today, with the retry recorded", async () => {
  const single = await readChart(attempts(outsideImage()).api, image, {});
  const fake = attempts(outsideImage(), outsideImage());
  const twice = await readChart(fake.api, image, {});
  assert.equal(fake.calls(), 4);
  assert.ok(!single.ok && !twice.ok);
  assert.deepEqual(twice.failure, single.failure);
  assert.equal(twice.failure.kind, "contract_violation");
  assert.equal(twice.failure.detail, "chart.traps[0]: region is outside the image (0 to 1)");
  assert.equal(twice.meta.retry?.firstFailure, "chart.traps[0]: region is outside the image (0 to 1)");
  assert.equal(twice.meta.usage.inputTokens, 40);
});

test("the retry never clamps or repairs a region", async () => {
  const outcome = await readChart(attempts(outsideImage(), outsideImage()).api, image, {});
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  const region = outcome.failure.reading.path === "read" ? outcome.failure.reading.chart.traps[0].evidence[0] : null;
  assert.deepEqual(region, { x: 0.9, y: 0.2, width: 0.3, height: 0.1 });
});

test("refusals and parse failures aren't retried", async () => {
  let calls = 0;
  const api: MessagesApi = {
    send: async () => {
      calls++;
      return {
        model: "claude-opus-5-5",
        stop_reason: "end_turn",
        stop_details: null,
        usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
        content: [{ type: "text", text: "not json" }],
      } as unknown as BetaMessage;
    },
    countTokens: async () => 0,
  };
  const outcome = await readChart(api, image, {});
  assert.ok(!outcome.ok && outcome.failure.kind === "parse_failed");
  assert.equal(calls, 1);
  assert.equal(outcome.meta.retry, null);
});

// A question that settles no trap (PRODUCT.md, When it asks): about.trap null in
// the contract, "none" on the wire.

const labelVsMark: Reading = chartReading(
  {
    questions: [
      question({
        id: "q1",
        prompt: "The printed label and the end of the drawn line disagree. Which should the reading use?",
        about: { trap: null, axis: "y", seriesId: "s1" },
        choices: [
          { id: "a", label: "The printed label" },
          { id: "b", label: "The drawn line" },
        ],
        bestGuessChoiceId: "a",
        affectsClaimIds: ["c1"],
      }),
    ],
    claims: [
      {
        id: "c1",
        text: "The latest value is the printed label.",
        basis: "read",
        value: null,
        evidence: [{ kind: "label", region: REGION, label: null }],
        dependsOnQuestionIds: ["q1"],
        status: "unconfirmed",
        assumption: "assumed the printed label is right",
      },
    ],
  },
  { traps: [] },
);

test("a question that settles no trap is about.trap null, sent as \"none\" on the wire", () => {
  const wire = toWire(labelVsMark);
  assert.equal(wire.questions[0].about.trap, "none");
  const { structure, details } = splitWire(wire);
  const parsed = combineWire(WireStructureSchema.parse(structure), WireDetailsSchema.parse(details));
  assert.deepEqual(fromWire(parsed), { reading: labelVsMark, problems: [] });
});

test("the wire schema offers \"none\" as a question's trap without adding a union", () => {
  const json = JSON.stringify(betaZodOutputFormat(WireDetailsSchema).schema);
  assert.match(json, /"enum":\["truncated_axis","log_scale","dual_axes","stacked","none"\]/);
});

test("readChart accepts a valid question that settles no trap", async () => {
  const outcome = await readChart(fakeRead(toWire(labelVsMark)).api, image);
  assert.ok(outcome.ok);
  assert.deepEqual(outcome.reading, labelVsMark);
});

test("a question that settles no trap must affect a claim", async () => {
  const wire = toWire(labelVsMark);
  wire.questions = wire.questions.map((q) => ({ ...q, affectsClaimIds: [] }));
  wire.claims = wire.claims.map((c) => ({ ...c, dependsOnQuestionIds: [], status: "clear" as const, assumption: "" }));
  const outcome = await readChart(fakeRead(wire).api, image);
  assert.ok(!outcome.ok && outcome.failure.kind === "contract_violation");
  assert.match(outcome.failure.detail, /question q1: settles no trap and affects no claim/);
});
