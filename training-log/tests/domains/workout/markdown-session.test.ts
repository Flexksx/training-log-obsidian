import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import type { ExerciseSet } from "../../../src/workout/core/domain/workout.ts";
import {
  applySessionChange,
  parseNote,
  sessionOf,
} from "../../../src/workout/obsidian/markdown-session.ts";

const DATE = IsoDate.of("2026-10-01");

const NOTE = `---
type: training-log-workout
date: 2026-10-01
---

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

  assert.equal(session.date.value, DATE.value);
  assert.deepEqual(
    session.exercises.map(exercise => [exercise.key.name, exercise.sets.length]),
    [
      ["Incline Bench Press", 2],
      ["Hanging Knee Abs", 2],
      ["Plank", 2],
    ],
  );
});

test("applySessionChange appends a set and preserves the note prose", () => {
  const result = applySessionChange(NOTE, {
    kind: "set",
    key: ExerciseKey.of("Hanging Knee Abs"),
    set: bodyweight(12),
  });

  assert.equal(result.status, "success");
  assert.match(result.text, /felt easy/);
  assert.deepEqual(
    sessionOf(DATE, parseNote(result.text)).exercises[1]?.sets.at(-1),
    bodyweight(12),
  );
});

test("applySessionChange appends a new exercise at the end", () => {
  const result = applySessionChange(NOTE, {
    kind: "exercise",
    key: ExerciseKey.of("Squat"),
  });

  assert.equal(result.status, "success");
  assert.deepEqual(
    sessionOf(DATE, parseNote(result.text)).exercises.map(
      exercise => exercise.key.name,
    ),
    ["Incline Bench Press", "Hanging Knee Abs", "Plank", "Squat"],
  );
});

test("applySessionChange returns the missing key instead of updated note text", () => {
  const key = ExerciseKey.of("Squat");

  const result = applySessionChange(NOTE, { kind: "set", key, set: bodyweight(5) });

  assert.deepEqual(result, { status: "exercise-not-found", key });
});

test("applySessionChange appends a weighted set with its formatting", () => {
  const result = applySessionChange(NOTE, {
    kind: "set",
    key: ExerciseKey.of("Incline Bench Press"),
    set: {
      kind: "weight",
      repCount: RepsCount.of(5),
      weight: Weight.of(100, "lbs"),
    },
  });

  assert.equal(result.status, "success");
  assert.match(result.text, /- 5 reps x 100 lbs/);
  assert.match(result.text, /- 10 reps × 40 kg/);
});

const kneeAbsTarget = {
  key: ExerciseKey.of("Hanging Knee Abs"),
  index: 1,
  expectedSets: [bodyweight(10), bodyweight(8)],
};

test("replacing a set changes only the selected set line", () => {
  const note = NOTE.replace("- 8 reps", "first set felt easy\n- 8 reps");

  const result = applySessionChange(note, {
    kind: "replace-set",
    target: kneeAbsTarget,
    set: bodyweight(12),
  });

  assert.deepEqual(result, {
    status: "success",
    text: note.replace("- 8 reps", "- 12 reps"),
  });
});

test("removing a set deletes only the selected set line", () => {
  const result = applySessionChange(NOTE, {
    kind: "remove-set",
    target: kneeAbsTarget,
  });

  assert.deepEqual(result, { status: "success", text: NOTE.replace("- 8 reps\n", "") });
});

test("removing a set rejects a row index from before another set was inserted", () => {
  const note = NOTE.replace("- 10 reps\n- 8 reps", "- 5 reps\n- 10 reps\n- 8 reps");

  const result = applySessionChange(note, {
    kind: "remove-set",
    target: kneeAbsTarget,
  });

  assert.deepEqual(result, { status: "stale-set-target", key: kneeAbsTarget.key });
});

test("replacing a set rejects a changed set even when the row count matches", () => {
  const note = NOTE.replace("- 8 reps", "- 9 reps");

  const result = applySessionChange(note, {
    kind: "replace-set",
    target: kneeAbsTarget,
    set: bodyweight(12),
  });

  assert.deepEqual(result, { status: "stale-set-target", key: kneeAbsTarget.key });
});
