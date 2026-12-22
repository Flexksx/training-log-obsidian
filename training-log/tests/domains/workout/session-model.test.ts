import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSession } from "../../../src/domains/workout/adapter/markdown-session.ts";
import type { ExerciseSet } from "../../../src/domains/workout/domain/exercise-set.ts";
import {
  bodySet,
  weightSet,
} from "../../../src/domains/workout/domain/exercise-set.ts";
import {
  Exercise,
  Session,
  UnknownExerciseError,
  UnknownSetError,
} from "../../../src/domains/workout/domain/session.ts";

const weight = (reps: number, kilograms: number): ExerciseSet => {
  const set = weightSet(reps, kilograms);
  assert.ok(set);
  return set;
};

const body = (reps: number): ExerciseSet => {
  const set = bodySet(reps);
  assert.ok(set);
  return set;
};

const squat = (): Exercise => Exercise.of("Squat", [weight(5, 100), weight(5, 100)]);

test("adding a set returns a new session and leaves the old one alone", () => {
  const before = Session.of([squat()]);
  const after = before.addSet("Squat", weight(3, 110));

  assert.equal(before.exerciseNamed("Squat")?.sets.length, 2);
  assert.deepEqual(after.exerciseNamed("Squat")?.lastSet(), {
    kind: "weight",
    reps: 3,
    kilograms: 110,
  });
  assert.notEqual(after, before);
});

test("a session refuses a set on an exercise it does not have", () => {
  assert.throws(
    () => Session.of([squat()]).addSet("Bench", body(5)),
    UnknownExerciseError,
  );
});

test("removing a set keeps the order and refuses a missing index", () => {
  const session = Session.of([squat()]);

  assert.deepEqual(session.removeSet("Squat", 0).exerciseNamed("Squat")?.sets, [
    { kind: "weight", reps: 5, kilograms: 100 },
  ]);
  assert.throws(() => session.removeSet("Squat", 2), UnknownSetError);
});

test("adding an exercise twice keeps one heading", () => {
  const session = Session.of([]).addExercise("Deadlift").addExercise("Deadlift");

  assert.deepEqual(
    session.exercises.map(exercise => exercise.name),
    ["Deadlift"],
  );
});

test("totals count only the exercises that hold sets", () => {
  assert.deepEqual(Session.of([squat(), Exercise.of("Empty")]).totals(), {
    exerciseNames: ["Squat"],
    setCount: 2,
    volumeKilograms: 1000,
  });
});

test("parsing a note builds the model the note describes", () => {
  assert.deepEqual(parseSession("## Squat\n- 5 reps × 100 kg\n").totals(), {
    exerciseNames: ["Squat"],
    setCount: 1,
    volumeKilograms: 500,
  });
});
