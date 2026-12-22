import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import {
  applySessionAddition,
  parseNote,
  sessionOf,
} from "../../../src/domains/workout/adapter/markdown-session.ts";
import {
  ExerciseNotFoundError,
  type ExerciseSet,
} from "../../../src/domains/workout/domain/workout.ts";

const DATE = "2026-10-01";

const NOTE = `---
type: workout
---
\`\`\`workout-logger
\`\`\`

## Incline Bench Press
- 10 reps × 40 kg
- 7 reps × 60 kg

## Hanging Knee Abs
- 10 reps
- 8 reps
felt easy

## Plank
- 1 min 30 s
- 45 s
`;

const bodyweight = (reps: number): ExerciseSet => ({
  kind: "bodyweight",
  repCount: RepsCount.of(reps),
});

test("sessionOf builds the session the note describes", () => {
  const session = sessionOf(DATE, parseNote(NOTE));

  assert.equal(session.date, DATE);
  assert.deepEqual(
    session.exercises.map(exercise => [exercise.name, exercise.sets.length]),
    [
      ["Incline Bench Press", 2],
      ["Hanging Knee Abs", 2],
      ["Plank", 2],
    ],
  );
});

test("applySessionAddition appends a set and preserves the note prose", () => {
  const text = applySessionAddition(DATE, NOTE, {
    kind: "set",
    exerciseName: "Hanging Knee Abs",
    set: bodyweight(12),
  });

  assert.match(text, /felt easy/);
  assert.deepEqual(
    sessionOf(DATE, parseNote(text)).exercises[1]?.sets.at(-1),
    bodyweight(12),
  );
});

test("applySessionAddition appends a new exercise at the end", () => {
  const text = applySessionAddition(DATE, NOTE, {
    kind: "exercise",
    exerciseName: "Squat",
  });

  assert.deepEqual(
    sessionOf(DATE, parseNote(text)).exercises.map(exercise => exercise.name),
    ["Incline Bench Press", "Hanging Knee Abs", "Plank", "Squat"],
  );
});

test("applySessionAddition rejects a set for a missing exercise", () => {
  assert.throws(
    () =>
      applySessionAddition(DATE, NOTE, {
        kind: "set",
        exerciseName: "Squat",
        set: bodyweight(5),
      }),
    ExerciseNotFoundError,
  );
});

test("applySessionAddition appends a weighted set with its formatting", () => {
  const text = applySessionAddition(DATE, NOTE, {
    kind: "set",
    exerciseName: "Incline Bench Press",
    set: {
      kind: "weight",
      repCount: RepsCount.of(5),
      weight: Weight.of(100),
    },
  });

  assert.match(text, /- 5 reps × 100 kg/);
});
