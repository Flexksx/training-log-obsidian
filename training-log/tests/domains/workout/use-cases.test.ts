import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import type {
  CreateWorkoutSession,
  FindWorkoutSessionByDate,
  SessionAddition,
  UpdateWorkoutSession,
} from "../../../src/domains/workout/application/ports.ts";
import {
  getWorkoutSession,
  logExercise,
  logSet,
  startWorkoutSession,
} from "../../../src/domains/workout/application/use-cases.ts";
import {
  ExerciseNotFoundError,
  type ExerciseSet,
  logExercise as logExerciseInSession,
  logSet as logSetInSession,
  type WorkoutSession,
} from "../../../src/domains/workout/domain/workout.ts";

const weighted = (reps: number, kilograms: number): ExerciseSet => ({
  kind: "weight",
  repCount: RepsCount.of(reps),
  weight: Weight.of(kilograms),
});

const emptySession = (): WorkoutSession => ({
  kind: "workout",
  date: "2026-01-01",
  exercises: [],
});

const applyAddition = (
  session: WorkoutSession,
  addition: SessionAddition,
): WorkoutSession => {
  switch (addition.kind) {
    case "exercise":
      return logExerciseInSession(session, addition.exerciseName);
    case "set":
      return logSetInSession(session, addition.exerciseName, addition.set);
  }
};

const inMemorySessionPort = (
  initial: WorkoutSession,
): { updateWorkoutSession: UpdateWorkoutSession; current: () => WorkoutSession } => {
  let current = initial;
  return {
    current: () => current,
    updateWorkoutSession: async addition => {
      current = applyAddition(current, addition);
      return current;
    },
  };
};

test("startWorkoutSession passes an empty session for the date to the port", async () => {
  let created: WorkoutSession | undefined;
  const createWorkoutSession: CreateWorkoutSession = async session => {
    created = session;
    return session;
  };

  await startWorkoutSession("2026-01-01", createWorkoutSession);

  assert.deepEqual(created, emptySession());
});

test("startWorkoutSession returns the session created by the port", async () => {
  const existing: WorkoutSession = {
    ...emptySession(),
    exercises: [{ name: "Deadlift", sets: [] }],
  };
  const createWorkoutSession: CreateWorkoutSession = async () => existing;

  const session = await startWorkoutSession("2026-01-01", createWorkoutSession);

  assert.equal(session, existing);
});

test("getWorkoutSession passes the date to the port and returns its session", async () => {
  const existing: WorkoutSession = {
    ...emptySession(),
    date: "2026-02-03",
    exercises: [{ name: "Deadlift", sets: [] }],
  };
  let requestedDate: string | undefined;
  const findWorkoutSessionByDate: FindWorkoutSessionByDate = async date => {
    requestedDate = date;
    return existing;
  };

  const session = await getWorkoutSession("2026-02-03", findWorkoutSessionByDate);

  assert.equal(requestedDate, "2026-02-03");
  assert.equal(session, existing);
});

test("getWorkoutSession returns undefined when the date has no session", async () => {
  const findWorkoutSessionByDate: FindWorkoutSessionByDate = async () => undefined;

  const session = await getWorkoutSession("2026-02-03", findWorkoutSessionByDate);

  assert.equal(session, undefined);
});

test("logExercise logs the exercise and persists the session", async () => {
  const port = inMemorySessionPort(emptySession());

  const session = await logExercise("Deadlift", port.updateWorkoutSession);

  assert.deepEqual(session.exercises, [{ name: "Deadlift", sets: [] }]);
  assert.deepEqual(port.current(), session);
});

test("logSet logs the set and persists the session", async () => {
  const port = inMemorySessionPort({
    ...emptySession(),
    exercises: [{ name: "Deadlift", sets: [] }],
  });

  const session = await logSet("Deadlift", weighted(5, 100), port.updateWorkoutSession);

  assert.deepEqual(session.exercises[0]?.sets, [weighted(5, 100)]);
  assert.deepEqual(port.current(), session);
});

test("logSet rejects and leaves the session unchanged when the exercise is missing", async () => {
  const before = emptySession();
  const port = inMemorySessionPort(before);

  await assert.rejects(
    logSet("Deadlift", weighted(5, 100), port.updateWorkoutSession),
    ExerciseNotFoundError,
  );
  assert.equal(port.current(), before);
});
