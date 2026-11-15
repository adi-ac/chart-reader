import {
  MAX_QUESTIONS,
  type Claim,
  type Limit,
  type Question,
  type Reading,
  type Region,
} from "./contract";

/**
 * Checks the rules Zod can't express. Returns one message per broken rule;
 * an empty list means the reading honours the contract.
 */
export function validateReading(reading: Reading): string[] {
  switch (reading.path) {
    case "read":
      return [
        ...checkQuestions(reading.questions, reading.claims),
        ...checkClaims(reading.claims, reading.questions),
        ...checkLimits(reading.limits, reading.questions),
        ...checkTrapQuestions(reading),
        ...reading.chart.traps.flatMap((t, i) =>
          t.evidence.flatMap((r) => checkRegion(r, `chart.traps[${i}]`)),
        ),
      ];
    case "cant_read_reliably":
      return [
        ...(reading.reasons.length === 0
          ? ["cant_read_reliably needs at least one reason"]
          : []),
        ...checkClaims(reading.claims, []),
        ...checkLimits(reading.limits, []),
      ];
    case "crop_to_single_chart":
      return reading.message.trim() ? [] : ["crop message is empty"];
    case "not_supported":
      return reading.supported.length === 0
        ? ["not_supported must list the supported types"]
        : [];
  }
}

function checkRegion(r: Region, where: string): string[] {
  const inRange = (n: number) => n >= 0 && n <= 1;
  const ok =
    inRange(r.x) &&
    inRange(r.y) &&
    r.width > 0 &&
    r.height > 0 &&
    r.x + r.width <= 1.001 &&
    r.y + r.height <= 1.001;
  return ok ? [] : [`${where}: region is outside the image (0 to 1)`];
}

function checkQuestions(questions: Question[], claims: Claim[]): string[] {
  const errors: string[] = [];
  if (questions.length > MAX_QUESTIONS) {
    errors.push(
      `${questions.length} questions; the cap is ${MAX_QUESTIONS}. Over the cap, the path is cant_read_reliably.`,
    );
  }
  const claimIds = new Set(claims.map((c) => c.id));
  for (const q of questions) {
    if (q.choices.length < 2 || q.choices.length > 4) {
      errors.push(`question ${q.id}: needs 2 to 4 choices`);
    }
    if (!q.choices.some((c) => c.id === q.bestGuessChoiceId)) {
      errors.push(`question ${q.id}: bestGuessChoiceId isn't one of its choices`);
    }
    for (const id of q.affectsClaimIds) {
      if (!claimIds.has(id)) errors.push(`question ${q.id}: unknown claim ${id}`);
    }
    // A question is only asked when a claim rests on its answer. One that
    // settles no trap has nothing else to justify it.
    if (q.about.trap === null && q.affectsClaimIds.length === 0) {
      errors.push(`question ${q.id}: settles no trap and affects no claim`);
    }
    errors.push(...checkRegion(q.spotlight, `question ${q.id} spotlight`));
  }
  for (let i = 1; i < questions.length; i++) {
    if (
      questions[i].affectsClaimIds.length >
      questions[i - 1].affectsClaimIds.length
    ) {
      errors.push("questions aren't ordered by how many claims they affect");
      break;
    }
  }
  return errors;
}

function checkClaims(claims: Claim[], questions: Question[]): string[] {
  const errors: string[] = [];
  const questionIds = new Set(questions.map((q) => q.id));
  for (const c of claims) {
    for (const id of c.dependsOnQuestionIds) {
      if (!questionIds.has(id)) errors.push(`claim ${c.id}: unknown question ${id}`);
    }
    if (c.dependsOnQuestionIds.length > 0 && c.status === "clear") {
      errors.push(`claim ${c.id}: depends on a question but is marked clear`);
    }
    if (c.status === "unconfirmed" && !c.assumption) {
      errors.push(`claim ${c.id}: unconfirmed but names no assumption`);
    }
    for (const e of c.evidence) {
      errors.push(...checkRegion(e.region, `claim ${c.id} evidence`));
    }
  }
  return errors;
}

function checkLimits(limits: Limit[], questions: Question[]): string[] {
  const questionIds = new Set(questions.map((q) => q.id));
  return limits.flatMap((l) =>
    l.questionId && !questionIds.has(l.questionId)
      ? [`limit ${l.id}: unknown question ${l.questionId}`]
      : [],
  );
}

function checkTrapQuestions(reading: Extract<Reading, { path: "read" }>): string[] {
  const questionIds = new Set(reading.questions.map((q) => q.id));
  return reading.chart.traps.flatMap((t) => {
    if (t.status !== "asked") return [];
    if (t.type === "missing_axis_or_units") {
      return ["missing units are never asked about; list them as a limit"];
    }
    return t.questionId && questionIds.has(t.questionId)
      ? []
      : [`trap ${t.type} is marked asked but points to no question`];
  });
}
