import assert from "node:assert/strict";
import { test } from "node:test";
import { Duration } from "../../src/domains/shared/duration.ts";
import { RepsCount } from "../../src/domains/shared/reps-count.ts";
import { Weight } from "../../src/domains/shared/weight.ts";
import {
  missingInputMessage,
  seedDraft,
  setFromDraft,
  withKind,
  withReps,
  withWeight,
} from "../../src/workout/ui/exercise-logger/draft-input/draft.ts";

const duration = (text: string): Duration => {
  const parsed = Duration.parse(text);
  assert.ok(parsed);
  return parsed;
};

test("a draft becomes a set only when the fields its kind needs are filled", () => {
  assert.deepEqual(
    setFromDraft({
      kind: "weight",
      repCount: RepsCount.of(8),
      weight: Weight.of(40, "kg"),
    }),
    {
      kind: "weight",
      repCount: RepsCount.of(8),
      weight: Weight.of(40, "kg"),
    },
  );
  assert.equal(
    setFromDraft({
      kind: "weight",
      repCount: RepsCount.of(8),
      weight: undefined,
    }),
    undefined,
  );
  assert.equal(
    setFromDraft({
      kind: "weight",
      repCount: undefined,
      weight: Weight.of(40, "kg"),
    }),
    undefined,
  );
  assert.equal(
    setFromDraft({
      kind: "bodyweight",
      repCount: undefined,
    }),
    undefined,
  );
  assert.deepEqual(
    setFromDraft({
      kind: "timed",
      minutes: 1,
      seconds: 30,
    }),
    {
      kind: "timed",
      duration: duration("90 s"),
    },
  );
  assert.equal(
    setFromDraft({
      kind: "timed",
      minutes: 0,
      seconds: 0,
    }),
    undefined,
  );
});

test("a seeded draft keeps the last set and its kind", () => {
  const seeded = seedDraft({ kind: "timed", duration: duration("125 s") });
  assert.equal(seeded.kind, "timed");
  assert.equal(setFromDraft(seeded)?.kind, "timed");
});

test("a seeded weighted draft keeps the last reps and weight", () => {
  const seeded = seedDraft({
    kind: "weight",
    repCount: RepsCount.of(5),
    weight: Weight.of(100, "kg"),
  });

  assert.deepEqual(seeded, {
    kind: "weight",
    repCount: RepsCount.of(5),
    weight: Weight.of(100, "kg"),
  });
});

test("a draft without logged sets uses the default set kind", () => {
  assert.equal(seedDraft().kind, "weight");
});

test("editing one field keeps the rest and supports clearing it", () => {
  const draft = { kind: "bodyweight" as const, repCount: RepsCount.of(8) };

  assert.deepEqual(withReps(draft, RepsCount.of(12)), {
    kind: "bodyweight",
    repCount: RepsCount.of(12),
  });
  assert.deepEqual(withReps(draft, undefined), {
    kind: "bodyweight",
    repCount: undefined,
  });
  assert.deepEqual(
    withWeight(
      { kind: "weight", repCount: RepsCount.of(8), weight: undefined },
      Weight.of(40, "kg"),
    ),
    { kind: "weight", repCount: RepsCount.of(8), weight: Weight.of(40, "kg") },
  );
  assert.equal(missingInputMessage("weight"), "Enter reps and weight");
  assert.equal(missingInputMessage("timed"), "Enter a time");
});

test("changing kind keeps reps between weighted and bodyweight drafts", () => {
  const weight = {
    kind: "weight" as const,
    repCount: RepsCount.of(8),
    weight: Weight.of(40, "kg"),
  };

  assert.deepEqual(withKind(weight, "bodyweight"), {
    kind: "bodyweight",
    repCount: RepsCount.of(8),
  });
  assert.deepEqual(withKind({ kind: "timed", minutes: 1, seconds: 30 }, "weight"), {
    kind: "weight",
    repCount: undefined,
    weight: Weight.of(20, "kg"),
  });
});
