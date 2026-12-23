import assert from "node:assert/strict";
import test from "node:test";
import { IsoDate } from "../../../../src/domains/shared/iso-date.ts";
import { RepsCount } from "../../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../../src/domains/shared/weight.ts";
import { ExerciseKey } from "../../../../src/workout/core/domain/exercise-key.ts";
import {
  type ExerciseSet,
  logExercise,
  logSet,
  startWorkoutSession,
  type WorkoutSession,
} from "../../../../src/workout/core/domain/workout.ts";

const DEADLIFT = ExerciseKey.of("Deadlift");

const weighted = (reps: number, kilograms: number): ExerciseSet => ({
  kind: "weight",
  repCount: RepsCount.of(reps),
  weight: Weight.of(kilograms, "kg"),
});

const bodyweight = (reps: number): ExerciseSet => ({
  kind: "bodyweight",
  repCount: RepsCount.of(reps),
});

const session = (): WorkoutSession => ({
  kind: "workout",
  date: IsoDate.of("2026-01-01"),
  exercises: [],
});

const setsOf = (
  current: WorkoutSession,
  key: ExerciseKey,
): readonly ExerciseSet[] | undefined =>
  current.exercises.find(exercise => exercise.key.name === key.name)?.sets;

test("startWorkoutSession creates an empty session for the date", () => {
  assert.deepEqual(startWorkoutSession(IsoDate.of("2026-01-01")), {
    kind: "workout",
    date: IsoDate.of("2026-01-01"),
    exercises: [],
  });
});

test("logExercise appends an exercise with no sets", () => {
  const result = logExercise(session(), DEADLIFT);

  assert.deepEqual(result.exercises, [{ key: DEADLIFT, sets: [] }]);
});

test("logExercise appends another exercise when the name is taken", () => {
  const once = logExercise(session(), DEADLIFT);
  const twice = logExercise(once, DEADLIFT);

  assert.notEqual(twice, once);
  assert.deepEqual(twice.exercises, [
    { key: DEADLIFT, sets: [] },
    { key: DEADLIFT, sets: [] },
  ]);
});

test("logSet appends the set to the end of the exercise list", () => {
  const first = weighted(5, 100);
  const second = bodyweight(8);
  const start = {
    ...session(),
    exercises: [{ key: DEADLIFT, sets: [first] }],
  };

  const result = logSet(start, DEADLIFT, second);

  assert.equal(result.status, "success");
  assert.deepEqual(setsOf(result.session, DEADLIFT), [first, second]);
});

test("logSet leaves the original session untouched", () => {
  const start = logExercise(session(), DEADLIFT);
  const result = logSet(start, DEADLIFT, weighted(5, 100));

  assert.equal(result.status, "success");
  assert.equal(setsOf(start, DEADLIFT)?.length, 0);
  assert.equal(setsOf(result.session, DEADLIFT)?.length, 1);
});

test("logSet returns the missing exercise key without changing the session", () => {
  const start = logExercise(session(), ExerciseKey.of("Squat"));

  const result = logSet(start, DEADLIFT, weighted(5, 100));

  assert.deepEqual(result, { status: "exercise-not-found", key: DEADLIFT });
  assert.deepEqual(start.exercises, [{ key: ExerciseKey.of("Squat"), sets: [] }]);
});
