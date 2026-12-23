import assert from "node:assert/strict";
import { test } from "node:test";
import { ExerciseLoggerState } from "../../src/workout/ui/exercise-logger-state.ts";

test("dispatching an action changes the snapshot and notifies subscribers", () => {
  const state = new ExerciseLoggerState();
  const before = state.value;
  let notifications = 0;
  state.subscribe(() => {
    notifications += 1;
  });

  state.dispatch({ type: "select", name: "Squat" });

  assert.notEqual(state.value, before);
  assert.deepEqual(state.value.focus, { kind: "appending", name: "Squat" });
  assert.equal(notifications, 1);
});

test("an action that leaves the state unchanged does not notify", () => {
  const state = new ExerciseLoggerState();
  let notifications = 0;
  state.subscribe(() => {
    notifications += 1;
  });

  state.dispatch({ type: "cancelEdit" });

  assert.equal(notifications, 0);
});

test("unsubscribing stops logger state notifications", () => {
  const state = new ExerciseLoggerState();
  let notifications = 0;
  const unsubscribe = state.subscribe(() => {
    notifications += 1;
  });

  unsubscribe();
  state.dispatch({ type: "select", name: "Squat" });

  assert.equal(notifications, 0);
});
