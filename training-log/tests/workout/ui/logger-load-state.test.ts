import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import type { WorkoutSession } from "../../../src/workout/core/domain/workout.ts";
import {
  initialLoggerLoadState,
  loggerLoadViewOf,
  updateLoggerLoadState,
} from "../../../src/workout/ui/logger-load-state.ts";

const SESSION: WorkoutSession = {
  kind: "workout",
  date: IsoDate.of("2026-01-01"),
  exercises: [],
};
const HISTORY: readonly WorkoutSession[] = [
  {
    kind: "workout",
    date: IsoDate.of("2025-12-29"),
    exercises: [{ key: ExerciseKey.of("Squat"), sets: [] }],
  },
];

test("the logger view waits until both resources load", () => {
  const initial = initialLoggerLoadState();

  assert.deepEqual(loggerLoadViewOf(initial), { kind: "loading" });

  const sessionLoaded = updateLoggerLoadState(initial, {
    type: "sessionLoaded",
    session: SESSION,
  });
  assert.deepEqual(loggerLoadViewOf(sessionLoaded), { kind: "loading" });
});

test("the logger view is ready once the session and workout history load", () => {
  const sessionLoaded = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "sessionLoaded",
    session: SESSION,
  });
  const loaded = updateLoggerLoadState(sessionLoaded, {
    type: "historyLoaded",
    history: HISTORY,
  });

  assert.deepEqual(loggerLoadViewOf(loaded), {
    kind: "ready",
    session: SESSION,
    history: HISTORY,
  });
});

test("a failed session load fails the logger view with its error", () => {
  const error = new Error("vault unavailable");
  const failed = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "sessionFailed",
    error,
  });

  assert.deepEqual(loggerLoadViewOf(failed), { kind: "failed", error });
});

test("a failed history load fails the logger view before the session resolves", () => {
  const error = new Error("history unavailable");
  const failed = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "historyFailed",
    error,
  });

  assert.deepEqual(loggerLoadViewOf(failed), { kind: "failed", error });
});

test("a resource that loads after failing produces a ready view", () => {
  const error = new Error("history unavailable");
  const failed = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "historyFailed",
    error,
  });
  const sessionLoaded = updateLoggerLoadState(failed, {
    type: "sessionLoaded",
    session: SESSION,
  });
  const recovered = updateLoggerLoadState(sessionLoaded, {
    type: "historyLoaded",
    history: HISTORY,
  });

  assert.deepEqual(loggerLoadViewOf(recovered), {
    kind: "ready",
    session: SESSION,
    history: HISTORY,
  });
});
