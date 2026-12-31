import assert from "node:assert/strict";
import { test } from "node:test";
import { searchExercises } from "../../../src/workout/core/application/use-cases.ts";
import { BUILT_IN_CATALOG } from "../../../src/workout/core/domain/built-in-catalog.ts";
import {
  categoryOf,
  mergeCatalog,
} from "../../../src/workout/core/domain/exercise-catalog.ts";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";

test("search keeps the ranker's order and excludes exercises already in the session", () => {
  const catalog = [
    { key: ExerciseKey.of("Incline Bench Press Machine"), category: "Chest" },
    { key: ExerciseKey.of("Incline Dumbbell Press"), category: "Chest" },
    { key: ExerciseKey.of("Incline Dumbbell Curl"), category: "Arms" },
  ] as const;
  const excluded = ExerciseKey.of("incline bench press machine");

  const results = searchExercises(catalog, "inc db", [excluded], (_, candidates) =>
    candidates.toReversed(),
  );

  assert.deepEqual(
    results.map(entry => entry.key.name),
    ["Incline Dumbbell Curl", "Incline Dumbbell Press"],
  );
});

test("blank search suggests recent exercises without invoking the ranker", () => {
  const catalog = mergeCatalog(BUILT_IN_CATALOG, [
    ExerciseKey.of("Incline Bench Press Machine"),
  ]);

  const results = searchExercises(catalog, "  ", [], () => {
    throw new Error("Blank searches must not call the ranker");
  });

  assert.equal(results[0]?.key.name, "Incline Bench Press Machine");
});

test("blank search falls back to catalog entries when all recent exercises are excluded", () => {
  const recent = ExerciseKey.of("Incline Bench Press Machine");
  const catalog = mergeCatalog(BUILT_IN_CATALOG, [recent]);

  const results = searchExercises(catalog, "", [recent], () => {
    throw new Error("Blank searches must not call the ranker");
  });

  assert.equal(results.length, 8);
  assert.ok(!results.some(entry => entry.key.normalizedName === recent.normalizedName));
});

test("muscle group rules check arms before back, so a triceps pulldown is arms", () => {
  assert.equal(
    categoryOf(BUILT_IN_CATALOG, ExerciseKey.of("Cable Triceps Pulldown")),
    "Arms",
  );
  assert.equal(
    categoryOf(BUILT_IN_CATALOG, ExerciseKey.of("Wide Grip Lat Pulldown")),
    "Back",
  );
  assert.equal(
    categoryOf(BUILT_IN_CATALOG, ExerciseKey.of("Triceps Pushdown")),
    "Arms",
  );
});

test("a custom catalog supplies its own categories", () => {
  const custom = {
    entries: [{ key: ExerciseKey.of("Squat"), category: "Arms" as const }],
    categoryRules: [],
  };
  assert.equal(mergeCatalog(custom, [])[0]?.category, "Arms");
  assert.equal(categoryOf(custom, ExerciseKey.of("Squat variation")), "Other");
});
