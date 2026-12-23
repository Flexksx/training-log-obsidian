import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../src/domains/shared/iso-date.ts";
import { ExerciseKey } from "../../src/workout/core/domain/exercise-key.ts";
import type { WorkoutSession } from "../../src/workout/core/domain/workout.ts";
import {
  initialLoggerLoadState,
  loggerLoadViewOf,
  updateLoggerLoadState,
} from "../../src/workout/ui/logger-load-state.ts";

const SESSION: WorkoutSession = {
  kind: "workout",
  date: IsoDate.of("2026-01-01"),
  exercises: [],
};
const RECENT_KEYS = [ExerciseKey.of("Squat")];

test("the logger view waits until both resources load", () => {
  const initial = initialLoggerLoadState();

  assert.deepEqual(loggerLoadViewOf(initial), { kind: "loading" });

  const sessionLoaded = updateLoggerLoadState(initial, {
    type: "sessionLoaded",
    session: SESSION,
  });
  assert.deepEqual(loggerLoadViewOf(sessionLoaded), { kind: "loading" });
});

test("the logger view is ready once the session and recent keys load", () => {
  const sessionLoaded = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "sessionLoaded",
    session: SESSION,
  });
  const loaded = updateLoggerLoadState(sessionLoaded, {
    type: "recentKeysLoaded",
    recentKeys: RECENT_KEYS,
  });

  assert.deepEqual(loggerLoadViewOf(loaded), {
    kind: "ready",
    session: SESSION,
    recentKeys: RECENT_KEYS,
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

test("a failed recent keys load fails the logger view before the session resolves", () => {
  const error = new Error("search unavailable");
  const failed = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "recentKeysFailed",
    error,
  });

  assert.deepEqual(loggerLoadViewOf(failed), { kind: "failed", error });
});

test("a resource that loads after failing produces a ready view", () => {
  const error = new Error("search unavailable");
  const failed = updateLoggerLoadState(initialLoggerLoadState(), {
    type: "recentKeysFailed",
    error,
  });
  const sessionLoaded = updateLoggerLoadState(failed, {
    type: "sessionLoaded",
    session: SESSION,
  });
  const recovered = updateLoggerLoadState(sessionLoaded, {
    type: "recentKeysLoaded",
    recentKeys: RECENT_KEYS,
  });

  assert.deepEqual(loggerLoadViewOf(recovered), {
    kind: "ready",
    session: SESSION,
    recentKeys: RECENT_KEYS,
  });
});
