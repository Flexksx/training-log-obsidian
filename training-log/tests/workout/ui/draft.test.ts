import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { TimedSetDuration } from "../../../src/domains/shared/timed-set-duration.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import {
  missingInputMessage,
  seedAppendDraft,
  seedDraft,
  setFromDraft,
  withKind,
  withMinutes,
  withReps,
  withSeconds,
  withWeight,
} from "../../../src/workout/ui/exercise-logger/draft-input/draft.ts";

const timedSetDuration = (minutes: number, seconds: number): TimedSetDuration => {
  const duration = TimedSetDuration.of(minutes, seconds);
  assert.ok(duration);
  return duration;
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
      duration: timedSetDuration(1, 30),
    }),
    {
      kind: "timed",
      duration: timedSetDuration(1, 30),
    },
  );
  assert.equal(setFromDraft({ kind: "timed", duration: undefined }), undefined);
});

test("a seeded draft keeps the last set and its kind", () => {
  const seeded = seedDraft({ kind: "timed", duration: timedSetDuration(2, 5) });
  assert.equal(seeded.kind, "timed");
  assert.deepEqual(seeded.duration, timedSetDuration(2, 5));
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

test("a fresh draft copies the first set's type and values from the last log", () => {
  const firstSet = { kind: "timed" as const, duration: timedSetDuration(0, 45) };
  const secondSet = { kind: "bodyweight" as const, repCount: RepsCount.of(10) };

  assert.deepEqual(seedAppendDraft([], [firstSet, secondSet]), firstSet);
});

test("an append draft still starts from today's latest set when one exists", () => {
  const current = { kind: "bodyweight" as const, repCount: RepsCount.of(10) };
  const previous = { kind: "timed" as const, duration: timedSetDuration(0, 45) };

  assert.deepEqual(seedAppendDraft([current], [previous]), current);
});

test("switching set type copies the first matching set from the last log", () => {
  const draft = { kind: "bodyweight" as const, repCount: RepsCount.of(12) };
  const firstWeighted = {
    kind: "weight" as const,
    repCount: RepsCount.of(8),
    weight: Weight.of(100, "lbs"),
  };
  const secondWeighted = {
    kind: "weight" as const,
    repCount: RepsCount.of(5),
    weight: Weight.of(60, "kg"),
  };
  assert.deepEqual(withKind(draft, "weight", [draft, firstWeighted, secondWeighted]), {
    kind: "weight",
    repCount: firstWeighted.repCount,
    weight: Weight.of(firstWeighted.weight.kilograms, "kg"),
  });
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
    withKind({ kind: "timed", duration: timedSetDuration(1, 30) }, "weight"),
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
    duration: timedSetDuration(2, 0),
  });
  assert.deepEqual(
    withSeconds({ kind: "timed", duration: timedSetDuration(1, 0) }, 120),
    {
      kind: "timed",
      duration: timedSetDuration(3, 0),
    },
  );
  assert.deepEqual(
    withMinutes({ kind: "timed", duration: timedSetDuration(0, 30) }, 2),
    {
      kind: "timed",
      duration: timedSetDuration(2, 30),
    },
  );
});
