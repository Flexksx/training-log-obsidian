import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import type {
  SessionAddition,
  UpdateWorkoutSession,
} from "../../../src/workout/core/application/ports.ts";
import {
  logExercise,
  logSet,
} from "../../../src/workout/core/application/use-cases.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import {
  type ExerciseSet,
  logExercise as logExerciseInSession,
  logSet as logSetInSession,
  type WorkoutSession,
} from "../../../src/workout/core/domain/workout.ts";

const DEADLIFT = ExerciseKey.of("Deadlift");

const weighted = (reps: number, kilograms: number): ExerciseSet => ({
  kind: "weight",
  repCount: RepsCount.of(reps),
  weight: Weight.of(kilograms, "kg"),
});

const emptySession = (): WorkoutSession => ({
  kind: "workout",
  date: IsoDate.of("2026-01-01"),
  exercises: [],
});

const applyAddition = (
  session: WorkoutSession,
  addition: SessionAddition,
): WorkoutSession => {
  switch (addition.kind) {
    case "exercise":
      return logExerciseInSession(session, addition.key);
    case "set": {
      const result = logSetInSession(session, addition.key, addition.set);
      if (result.status === "exercise-not-found") {
        throw new Error(`No "${result.key.name}" exercise in this session`);
      }
      return result.session;
    }
  }
};

const inMemorySessionPort = (
  initial: WorkoutSession,
): { updateWorkoutSession: UpdateWorkoutSession; current: () => WorkoutSession } => {
  let current = initial;
  return {
    current: () => current,
    updateWorkoutSession: async addition => {
      if (addition.kind === "replace-set" || addition.kind === "remove-set") {
        throw new Error(`Unexpected set change: ${addition.kind}`);
      }
      current = applyAddition(current, addition);
      return current;
    },
  };
};

test("logExercise logs the exercise and persists the session", async () => {
  const port = inMemorySessionPort(emptySession());

  const session = await logExercise(DEADLIFT, port.updateWorkoutSession);

  assert.deepEqual(session.exercises, [{ key: DEADLIFT, sets: [] }]);
  assert.deepEqual(port.current(), session);
});

test("logSet logs the set and persists the session", async () => {
  const port = inMemorySessionPort({
    ...emptySession(),
    exercises: [{ key: DEADLIFT, sets: [] }],
  });

  const session = await logSet(DEADLIFT, weighted(5, 100), port.updateWorkoutSession);

  assert.deepEqual(session.exercises[0]?.sets, [weighted(5, 100)]);
  assert.deepEqual(port.current(), session);
});

test("logSet propagates a failure from the update port", async () => {
  const failure = new Error("Vault write failed");
  const updateWorkoutSession: UpdateWorkoutSession = async () => {
    throw failure;
  };

  await assert.rejects(
    logSet(DEADLIFT, weighted(5, 100), updateWorkoutSession),
    failure,
  );
});
