import assert from "node:assert/strict";
import test from "node:test";
import { RepsCount } from "../../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../../src/domains/shared/weight.ts";
import {
  ExerciseNotFoundError,
  type ExerciseSet,
  logExercise,
  logSet,
  startWorkoutSession,
  type WorkoutSession,
} from "../../../../src/domains/workout/domain/workout.ts";

const weighted = (reps: number, kilograms: number): ExerciseSet => ({
  kind: "weight",
  repCount: RepsCount.of(reps),
  weight: Weight.of(kilograms),
});

const bodyweight = (reps: number): ExerciseSet => ({
  kind: "bodyweight",
  repCount: RepsCount.of(reps),
});

const session = (): WorkoutSession => ({
  kind: "workout",
  date: "2026-01-01",
  exercises: [],
});

const setsOf = (
  current: WorkoutSession,
  name: string,
): readonly ExerciseSet[] | undefined =>
  current.exercises.find(exercise => exercise.name === name)?.sets;

test("startWorkoutSession creates an empty session for the date", () => {
  assert.deepEqual(startWorkoutSession("2026-01-01"), {
    kind: "workout",
    date: "2026-01-01",
    exercises: [],
  });
});

test("logExercise appends an exercise with no sets", () => {
  const result = logExercise(session(), "Deadlift");

  assert.deepEqual(result.exercises, [{ name: "Deadlift", sets: [] }]);
});

test("logExercise appends another exercise when the name is taken", () => {
  const once = logExercise(session(), "Deadlift");
  const twice = logExercise(once, "Deadlift");

  assert.notEqual(twice, once);
  assert.deepEqual(twice.exercises, [
    { name: "Deadlift", sets: [] },
    { name: "Deadlift", sets: [] },
  ]);
});

test("logSet appends the set to the end of the exercise list", () => {
  const first = weighted(5, 100);
  const second = bodyweight(8);
  const start = logExercise(session(), "Deadlift");
  const withFirst = logSet(start, "Deadlift", first);
  const result = logSet(withFirst, "Deadlift", second);

  assert.deepEqual(setsOf(result, "Deadlift"), [first, second]);
});

test("logSet leaves the original session untouched", () => {
  const start = logExercise(session(), "Deadlift");
  const result = logSet(start, "Deadlift", weighted(5, 100));

  assert.equal(setsOf(start, "Deadlift")?.length, 0);
  assert.equal(setsOf(result, "Deadlift")?.length, 1);
});

test("logSet rejects an exercise the session lacks", () => {
  assert.throws(
    () => logSet(session(), "Deadlift", weighted(5, 100)),
    ExerciseNotFoundError,
  );
});
