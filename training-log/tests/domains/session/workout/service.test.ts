import assert from "node:assert/strict";
import test from "node:test";
import type {
  ExerciseSet,
  WorkoutSession,
} from "../../../../src/domains/session/workout/model.ts";
import {
  editSet,
  findSetInSession,
  logExercise,
  logSet,
  removeSet,
  type WorkoutUpdateResult,
} from "../../../../src/domains/session/workout/service.ts";
import { RepsCount } from "../../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../../src/domains/shared/weight.ts";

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

const updatedSession = (result: WorkoutUpdateResult): WorkoutSession => {
  if (result.status !== "success") {
    throw new Error(`expected success, got ${result.status}`);
  }
  return result.session;
};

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
  const withFirst = updatedSession(logSet(start, "Deadlift", first));
  const result = updatedSession(logSet(withFirst, "Deadlift", second));

  assert.deepEqual(setsOf(result, "Deadlift"), [first, second]);
});

test("logSet leaves the original session untouched", () => {
  const start = logExercise(session(), "Deadlift");
  const result = updatedSession(logSet(start, "Deadlift", weighted(5, 100)));

  assert.equal(setsOf(start, "Deadlift")?.length, 0);
  assert.equal(setsOf(result, "Deadlift")?.length, 1);
});

test("logSet reports an exercise the session lacks", () => {
  assert.deepEqual(logSet(session(), "Deadlift", weighted(5, 100)), {
    status: "exercise-not-found",
    exerciseName: "Deadlift",
  });
});

test("removeSet drops the set at the given index", () => {
  const first = weighted(5, 100);
  const second = weighted(5, 110);
  const third = weighted(5, 120);
  const start = logExercise(session(), "Deadlift");
  const withFirst = updatedSession(logSet(start, "Deadlift", first));
  const withSecond = updatedSession(logSet(withFirst, "Deadlift", second));
  const logged = updatedSession(logSet(withSecond, "Deadlift", third));
  const result = updatedSession(removeSet(logged, "Deadlift", 1));

  assert.deepEqual(setsOf(result, "Deadlift"), [first, third]);
});

test("removeSet reports an index without a set", () => {
  const start = logExercise(session(), "Deadlift");
  const logged = updatedSession(logSet(start, "Deadlift", weighted(5, 100)));

  assert.deepEqual(removeSet(logged, "Deadlift", 1), {
    status: "set-not-found",
    exerciseName: "Deadlift",
    setIndex: 1,
  });
  assert.deepEqual(removeSet(logged, "Deadlift", -1), {
    status: "set-not-found",
    exerciseName: "Deadlift",
    setIndex: -1,
  });
});

test("removeSet reports an exercise the session lacks", () => {
  assert.deepEqual(removeSet(session(), "Deadlift", 0), {
    status: "exercise-not-found",
    exerciseName: "Deadlift",
  });
});

test("editSet replaces the set at the given index", () => {
  const first = weighted(5, 100);
  const second = weighted(5, 110);
  const third = weighted(5, 120);
  const edited = bodyweight(8);
  const start = logExercise(session(), "Deadlift");
  const withFirst = updatedSession(logSet(start, "Deadlift", first));
  const withSecond = updatedSession(logSet(withFirst, "Deadlift", second));
  const logged = updatedSession(logSet(withSecond, "Deadlift", third));
  const result = updatedSession(editSet(logged, "Deadlift", 1, edited));

  assert.deepEqual(setsOf(result, "Deadlift"), [first, edited, third]);
});

test("editSet reports an index without a set", () => {
  const start = logExercise(session(), "Deadlift");
  const logged = updatedSession(logSet(start, "Deadlift", weighted(5, 100)));

  assert.deepEqual(editSet(logged, "Deadlift", 1, bodyweight(8)), {
    status: "set-not-found",
    exerciseName: "Deadlift",
    setIndex: 1,
  });
});

test("editSet reports an exercise the session lacks", () => {
  assert.deepEqual(editSet(session(), "Deadlift", 0, bodyweight(8)), {
    status: "exercise-not-found",
    exerciseName: "Deadlift",
  });
});

test("editSet rejects a fractional set index", () => {
  const start = logExercise(session(), "Deadlift");
  const logged = updatedSession(logSet(start, "Deadlift", weighted(5, 100)));

  assert.deepEqual(editSet(logged, "Deadlift", 0.5, bodyweight(8)), {
    status: "set-not-found",
    exerciseName: "Deadlift",
    setIndex: 0.5,
  });
});

test("findSetInSession returns the set at the given index", () => {
  const first = weighted(5, 100);
  const second = bodyweight(8);
  const start = logExercise(session(), "Deadlift");
  const withFirst = updatedSession(logSet(start, "Deadlift", first));
  const logged = updatedSession(logSet(withFirst, "Deadlift", second));

  assert.deepEqual(findSetInSession(logged, "Deadlift", 1), {
    status: "found",
    set: second,
  });
});

test("findSetInSession reports an index without a set", () => {
  const start = logExercise(session(), "Deadlift");
  const logged = updatedSession(logSet(start, "Deadlift", weighted(5, 100)));

  assert.deepEqual(findSetInSession(logged, "Deadlift", 1), {
    status: "set-not-found",
    exerciseName: "Deadlift",
    setIndex: 1,
  });
});

test("findSetInSession reports an exercise the session lacks", () => {
  assert.deepEqual(findSetInSession(session(), "Deadlift", 0), {
    status: "exercise-not-found",
    exerciseName: "Deadlift",
  });
});
