import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";
import { Weight } from "../../../src/domains/shared/weight.ts";
import {
  exerciseProgress,
  lastPerformance,
} from "../../../src/domains/workout/application/progress.ts";
import {
  mergeCatalog,
  searchCatalog,
} from "../../../src/domains/workout/application/search.ts";
import type { Workout } from "../../../src/domains/workout/application/workout.ts";
import { BUILT_IN_CATALOG } from "../../../src/domains/workout/data/built-in-catalog.ts";
import { muscleGroupOf } from "../../../src/domains/workout/domain/catalog.ts";
import type {
  ExerciseSet,
  WorkoutSession,
} from "../../../src/domains/workout/domain/workout.ts";

const weightSet = (reps: number, kilograms: number): ExerciseSet => ({
  kind: "weight",
  repCount: RepsCount.of(reps),
  weight: Weight.of(kilograms),
});

const sessionWith = (
  date: string,
  exerciseName: string,
  set: ExerciseSet,
): WorkoutSession => ({
  kind: "workout",
  date,
  exercises: [{ name: exerciseName, sets: [set] }],
});

const workout = (
  date: string,
  notePath: string,
  exerciseName: string,
  set: ExerciseSet,
): Workout => ({
  date,
  notePath,
  session: sessionWith(date, exerciseName, set),
});

test("search finds abbreviations and ranks recent names first", () => {
  const catalog = mergeCatalog(BUILT_IN_CATALOG, ["Incline Bench Press Machine"]);
  assert.equal(
    searchCatalog(catalog, "inc db pr", [])[0]?.name,
    "Incline Dumbbell Press",
  );
  assert.equal(searchCatalog(catalog, "", [])[0]?.name, "Incline Bench Press Machine");
  assert.equal(searchCatalog(catalog, "", ["incline bench press machine"]).length, 8);
});

test("progress compares estimated one-rep max and finds the last earlier session", () => {
  const workouts = [
    workout("2026-10-01", "a.md", "Squat", weightSet(5, 100)),
    workout("2026-10-04", "b.md", "squat", weightSet(10, 90)),
  ];
  const [squat] = exerciseProgress(BUILT_IN_CATALOG, workouts);
  assert.equal(squat?.efforts.length, 2);
  assert.equal(squat?.last.notePath, "b.md");
  assert.ok((squat?.change ?? 0) > 0);
  assert.equal(
    lastPerformance(workouts.toReversed(), "Squat", "2026-10-04")?.date,
    "2026-10-01",
  );
  assert.equal(
    lastPerformance(workouts.toReversed(), "Squat", "2026-10-01"),
    undefined,
  );
});

test("muscle group rules check arms before back, so a triceps pulldown is arms", () => {
  assert.equal(muscleGroupOf(BUILT_IN_CATALOG, "Cable Triceps Pulldown"), "Arms");
  assert.equal(muscleGroupOf(BUILT_IN_CATALOG, "Wide Grip Lat Pulldown"), "Back");
  assert.equal(muscleGroupOf(BUILT_IN_CATALOG, "Triceps Pushdown"), "Arms");
});

test("catalog inputs control search and progress without changing the defaults", () => {
  const custom = {
    entries: [{ name: "Squat", group: "Arms" as const }],
    groupRules: [],
  };
  const workouts = [workout("2026-10-01", "a.md", "Squat", weightSet(5, 100))];
  assert.equal(mergeCatalog(custom, [])[0]?.group, "Arms");
  assert.equal(exerciseProgress(custom, workouts)[0]?.group, "Arms");
  assert.equal(exerciseProgress(BUILT_IN_CATALOG, workouts)[0]?.group, "Legs");
  assert.equal(muscleGroupOf(custom, "Squat variation"), "Other");
});
