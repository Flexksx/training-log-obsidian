import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { TimedSetDuration } from "../../../src/domains/shared/timed-set-duration.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import type { ExerciseSet } from "../../../src/workout/core/domain/workout.ts";
import {
  deserializeSet,
  serializeSet,
} from "../../../src/workout/obsidian/exercise-mapper.ts";

const weightSet: ExerciseSet = {
  kind: "weight",
  repCount: RepsCount.of(8),
  weight: Weight.of(17.5, "kg"),
};

const poundsSet: ExerciseSet = {
  kind: "weight",
  repCount: RepsCount.of(6),
  weight: Weight.of(135, "lbs"),
};

const bodyweightSet: ExerciseSet = {
  kind: "bodyweight",
  repCount: RepsCount.of(10),
};

const timedDuration = TimedSetDuration.of(1, 30);
assert.ok(timedDuration);
const timedSet: ExerciseSet = { kind: "timed", duration: timedDuration };

test("deserializeSet reads legacy weighted bullets", () => {
  assert.deepEqual(deserializeSet("- 8 reps × 17.5 kg"), weightSet);
  assert.deepEqual(deserializeSet("- 8 x 17.5 kg"), weightSet);
  assert.deepEqual(deserializeSet("- 6 x 135 lbs"), poundsSet);
});

test("deserializeSet rejects malformed set lines", () => {
  assert.equal(deserializeSet("- felt heavy"), undefined);
  assert.equal(deserializeSet("- "), undefined);
  assert.equal(deserializeSet("- 0 reps"), undefined);
  assert.equal(deserializeSet("- 8 x 60"), undefined);
  assert.equal(deserializeSet("- 8 x 60 oz"), undefined);
  assert.equal(deserializeSet("- 8 x 60 kg extra text"), undefined);
});

const canonicalSets: readonly (readonly [string, ExerciseSet])[] = [
  ["- 8 reps x 17.5 kg", weightSet],
  ["- 6 reps x 135 lbs", poundsSet],
  ["- 10 reps", bodyweightSet],
  ["- 1 min 30 s", timedSet],
];

for (const [bullet, set] of canonicalSets) {
  test(`serializeSet writes ${bullet}`, () => {
    assert.equal(serializeSet(set), bullet);
  });

  test(`deserializeSet reads ${bullet}`, () => {
    assert.deepEqual(deserializeSet(bullet), set);
  });
}

test("a timed set round-trips fractional seconds without rounding", () => {
  const duration = TimedSetDuration.of(0, 61.25);
  assert.ok(duration);
  const set: ExerciseSet = { kind: "timed", duration };
  assert.deepEqual(deserializeSet(serializeSet(set)), set);
});
