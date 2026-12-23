import assert from "node:assert/strict";
import { test } from "node:test";
import { Duration } from "../../src/domains/shared/duration.ts";
import { RepsCount } from "../../src/domains/shared/reps-count.ts";
import { TimedSetDuration } from "../../src/domains/shared/timed-set-duration.ts";
import { Weight } from "../../src/domains/shared/weight.ts";
import {
  missingInputMessage,
  seedDraft,
  setFromDraft,
  withKind,
  withMinutes,
  withReps,
  withSeconds,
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
      duration: TimedSetDuration.of(1, 30),
    }),
    {
      kind: "timed",
      duration: duration("90 s"),
    },
  );
  assert.equal(setFromDraft({ kind: "timed", duration: undefined }), undefined);
});

test("a seeded draft keeps the last set and its kind", () => {
  const seeded = seedDraft({ kind: "timed", duration: duration("125 s") });
  assert.equal(seeded.kind, "timed");
  assert.deepEqual(seeded.duration, TimedSetDuration.of(2, 5));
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
  assert.deepEqual(
    withKind({ kind: "timed", duration: TimedSetDuration.of(1, 30) }, "weight"),
    {
      kind: "weight",
      repCount: undefined,
      weight: Weight.of(20, "kg"),
    },
  );
});

test("timed fields normalize seconds into minutes", () => {
  const started = { kind: "timed" as const, duration: undefined };

  assert.deepEqual(withSeconds(started, 120), {
    kind: "timed",
    duration: TimedSetDuration.of(2, 0),
  });
  assert.deepEqual(
    withSeconds({ kind: "timed", duration: TimedSetDuration.of(1, 0) }, 120),
    {
      kind: "timed",
      duration: TimedSetDuration.of(3, 0),
    },
  );
  assert.deepEqual(
    withMinutes({ kind: "timed", duration: TimedSetDuration.of(0, 30) }, 2),
    {
      kind: "timed",
      duration: TimedSetDuration.of(2, 30),
    },
  );
});
