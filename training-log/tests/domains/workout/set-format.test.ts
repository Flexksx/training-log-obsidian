import assert from "node:assert/strict";
import { test } from "node:test";
import { Duration } from "../../../src/domains/shared/duration.ts";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import {
  formatSet,
  parseSet,
} from "../../../src/domains/workout/adapter/set-format.ts";
import type { ExerciseSet } from "../../../src/domains/workout/domain/workout.ts";

const weightSet: ExerciseSet = {
  kind: "weight",
  repCount: RepsCount.of(8),
  weight: Weight.of(17.5),
};

const bodyweightSet: ExerciseSet = {
  kind: "bodyweight",
  repCount: RepsCount.of(10),
};

const timedDuration = Duration.parse("1 min 30 s");
assert.ok(timedDuration);
const timedSet: ExerciseSet = { kind: "timed", duration: timedDuration };

test("parseSet reads each set kind", () => {
  assert.deepEqual(parseSet("- 8 reps × 17.5 kg"), weightSet);
  assert.deepEqual(parseSet("- 8 reps × 0 kg"), {
    kind: "bodyweight",
    repCount: RepsCount.of(8),
  });
  assert.deepEqual(parseSet("- 10 reps"), bodyweightSet);
  assert.deepEqual(parseSet("- 1 min 30 s"), timedSet);
});

test("parseSet rejects lines that are not sets", () => {
  assert.equal(parseSet("- felt heavy"), undefined);
  assert.equal(parseSet("- "), undefined);
  assert.equal(parseSet("- 0 reps"), undefined);
});

test("formatSet renders each set kind", () => {
  assert.equal(formatSet(weightSet), "8 reps × 17.5 kg");
  assert.equal(formatSet(bodyweightSet), "10 reps");
  assert.equal(formatSet(timedSet), "1 min 30 s");
});

test("formatSet output parses back to the same set", () => {
  assert.deepEqual(parseSet(`- ${formatSet(weightSet)}`), weightSet);
  assert.deepEqual(parseSet(`- ${formatSet(bodyweightSet)}`), bodyweightSet);
  assert.deepEqual(parseSet(`- ${formatSet(timedSet)}`), timedSet);
});
