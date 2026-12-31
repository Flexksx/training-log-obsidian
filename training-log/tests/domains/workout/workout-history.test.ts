import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import { setsFromLastExerciseLog } from "../../../src/workout/core/domain/workout-history.ts";
import type {
  BodyweightSet,
  ExerciseLog,
  WeightedSet,
  WorkoutSession,
} from "../../../src/workout/core/domain/workout.ts";

const BENCH = ExerciseKey.of("Bench Press");
const BODYWEIGHT_SET: BodyweightSet = { kind: "bodyweight", repCount: RepsCount.of(8) };

const weighted = (kilograms: number): WeightedSet => ({
  kind: "weight",
  repCount: RepsCount.of(8),
  weight: Weight.of(kilograms, "kg"),
});

const workout = (date: string, exercise: ExerciseLog): WorkoutSession => ({
  kind: "workout",
  date: IsoDate.of(date),
  exercises: [exercise],
});

test("exercise history returns the sets in order from its last recorded workout", () => {
  const history = [
    workout("2026-04-05", { key: BENCH, sets: [] }),
    workout("2026-04-04", { key: ExerciseKey.of("Squat"), sets: [weighted(100)] }),
    workout("2026-04-03", {
      key: ExerciseKey.of("bench press"),
      sets: [BODYWEIGHT_SET, weighted(45), weighted(60)],
    }),
    workout("2026-04-02", { key: BENCH, sets: [weighted(40)] }),
  ];

  assert.deepEqual(setsFromLastExerciseLog(BENCH, history), [
    BODYWEIGHT_SET,
    weighted(45),
    weighted(60),
  ]);
});

test("exercise history does not borrow a set type from an older log", () => {
  const history = [
    workout("2026-04-03", { key: BENCH, sets: [BODYWEIGHT_SET] }),
    workout("2026-04-02", { key: BENCH, sets: [weighted(40)] }),
  ];

  assert.deepEqual(setsFromLastExerciseLog(BENCH, history), [BODYWEIGHT_SET]);
});
