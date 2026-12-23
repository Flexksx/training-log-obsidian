import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import type {
  CreateWorkoutSession,
  FindWorkoutSessionByDate,
  SessionAddition,
  UpdateWorkoutSession,
} from "../../../src/workout/core/application/ports.ts";
import {
  getWorkoutSession,
  logExercise,
  logSet,
  startWorkoutSession,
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

test("startWorkoutSession passes an empty session for the date to the port", async () => {
  let created: WorkoutSession | undefined;
  const createWorkoutSession: CreateWorkoutSession = async session => {
    created = session;
    return session;
  };

  await startWorkoutSession(IsoDate.of("2026-01-01"), createWorkoutSession);

  assert.deepEqual(created, emptySession());
});

test("startWorkoutSession returns the session created by the port", async () => {
  const existing: WorkoutSession = {
    ...emptySession(),
    exercises: [{ key: DEADLIFT, sets: [] }],
  };
  const createWorkoutSession: CreateWorkoutSession = async () => existing;

  const session = await startWorkoutSession(
    IsoDate.of("2026-01-01"),
    createWorkoutSession,
  );

  assert.equal(session, existing);
});

test("getWorkoutSession passes the date to the port and returns its session", async () => {
  const existing: WorkoutSession = {
    ...emptySession(),
    date: IsoDate.of("2026-02-03"),
    exercises: [{ key: DEADLIFT, sets: [] }],
  };
  let requestedDate: IsoDate | undefined;
  const findWorkoutSessionByDate: FindWorkoutSessionByDate = async date => {
    requestedDate = date;
    return existing;
  };

  const session = await getWorkoutSession(
    IsoDate.of("2026-02-03"),
    findWorkoutSessionByDate,
  );

  assert.equal(requestedDate?.value, "2026-02-03");
  assert.equal(session, existing);
});

test("getWorkoutSession returns undefined when the date has no session", async () => {
  const findWorkoutSessionByDate: FindWorkoutSessionByDate = async () => undefined;

  const session = await getWorkoutSession(
    IsoDate.of("2026-02-03"),
    findWorkoutSessionByDate,
  );

  assert.equal(session, undefined);
});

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
