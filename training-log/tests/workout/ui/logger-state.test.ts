import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import type { ExerciseSet } from "../../../src/workout/core/domain/workout.ts";
import { seedDraft } from "../../../src/workout/ui/exercise-logger/draft-input/draft.ts";
import {
  initialLoggerState,
  updateLoggerState,
} from "../../../src/workout/ui/logger-state.ts";

test("adding an exercise selects it and closes and clears the search", () => {
  const initial = initialLoggerState();
  const searched = updateLoggerState(initial, { type: "search", query: "squat" });
  const added = updateLoggerState(searched, { type: "exerciseAdded", name: "Squat" });

  assert.deepEqual(added, {
    focus: { kind: "appending", name: "Squat" },
    search: { kind: "closed" },
    drafts: {},
  });
  assert.deepEqual(searched.search, { kind: "searching", query: "squat" });
});

test("saving a draft keeps other drafts and does not retain a mutable input", () => {
  const draft = { kind: "bodyweight" as const, repCount: RepsCount.of(8) };
  const initial = initialLoggerState();
  const saved = updateLoggerState(initial, {
    type: "saveDraft",
    name: "Pull-up",
    draft,
  });
  const next = updateLoggerState(saved, { type: "saveDraft", name: "Dip", draft });
  draft.repCount = RepsCount.of(9);

  assert.deepEqual(next.drafts["Pull-up"], {
    kind: "bodyweight",
    repCount: RepsCount.of(8),
  });
  assert.deepEqual(next.drafts.Dip, { kind: "bodyweight", repCount: RepsCount.of(8) });
  assert.deepEqual(initial.drafts, {});
});

test("closing and reopening the search clears its query", () => {
  const searched = updateLoggerState(initialLoggerState(), {
    type: "search",
    query: "press",
  });
  const closed = updateLoggerState(searched, { type: "closeAdd" });
  const reopened = updateLoggerState(closed, { type: "search", query: "" });
  assert.deepEqual(closed.search, { kind: "closed" });
  assert.deepEqual(reopened.search, { kind: "searching", query: "" });
});

const set: ExerciseSet = { kind: "bodyweight", repCount: RepsCount.of(8) };
const target = { key: ExerciseKey.of("Pull-up"), index: 0, expectedSets: [set] };
const bodyweightDraft = (reps: number) => ({
  kind: "bodyweight" as const,
  repCount: RepsCount.of(reps),
});

test("canceling an edit returns to appending without changing the append draft", () => {
  const appendDraft = bodyweightDraft(12);
  const appending = updateLoggerState(initialLoggerState(), {
    type: "saveDraft",
    name: target.key.name,
    draft: appendDraft,
  });
  const editing = updateLoggerState(appending, { type: "editSet", target });
  const changed = updateLoggerState(editing, {
    type: "changeEdit",
    draft: bodyweightDraft(9),
  });

  const canceled = updateLoggerState(changed, { type: "cancelEdit" });

  assert.deepEqual(editing.focus, {
    kind: "editing-set",
    target,
    draft: seedDraft(set),
  });
  assert.deepEqual(canceled.focus, { kind: "appending", name: target.key.name });
  assert.deepEqual(canceled.drafts[target.key.name], appendDraft);
});

test("a failed save restores the edit with the unsaved draft", () => {
  const editing = updateLoggerState(initialLoggerState(), { type: "editSet", target });
  const draft = bodyweightDraft(9);
  const changed = updateLoggerState(editing, { type: "changeEdit", draft });
  const saving = updateLoggerState(changed, { type: "saveEdit", target });

  const failed = updateLoggerState(saving, { type: "editSaveFailed", target });

  assert.deepEqual(failed.focus, { kind: "editing-set", target, draft });
});

test("saving an edit returns to appending", () => {
  const editing = updateLoggerState(initialLoggerState(), { type: "editSet", target });
  const saving = updateLoggerState(editing, { type: "saveEdit", target });

  const saved = updateLoggerState(saving, { type: "editSaved", target });

  assert.deepEqual(saved.focus, { kind: "appending", name: target.key.name });
});
