import type { ExerciseKey } from "./exercise-key.ts";

export const EXERCISE_CATEGORIES = [
  "Chest",
  "Back",
  "Shoulders",
  "Legs",
  "Arms",
  "Core",
  "Full body",
  "Cardio",
  "Mobility",
  "Other",
] as const;

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export type CatalogEntry = {
  readonly key: ExerciseKey;
  readonly category: ExerciseCategory;
};

export type ExerciseCatalog = {
  readonly entries: readonly CatalogEntry[];
  readonly categoryRules: readonly (readonly [ExerciseCategory, RegExp])[];
};

export type SearchEntry = CatalogEntry & { readonly recentRank?: number };

const RECENT_LIMIT = 8;

export const categoryOf = (
  catalog: ExerciseCatalog,
  key: ExerciseKey,
): ExerciseCategory =>
  catalog.entries.find(entry => entry.key.normalizedName === key.normalizedName)
    ?.category ??
  catalog.categoryRules.find(([, pattern]) => pattern.test(key.name))?.[0] ??
  "Other";

export const mergeCatalog = (
  catalog: ExerciseCatalog,
  recentKeys: readonly ExerciseKey[],
): SearchEntry[] => {
  const byKey = new Map<string, SearchEntry>(
    catalog.entries.map(entry => [entry.key.normalizedName, entry]),
  );
  recentKeys.forEach((key, recentRank) => {
    const known = byKey.get(key.normalizedName);
    if (known?.recentRank !== undefined) {
      return;
    }
    byKey.set(key.normalizedName, {
      category: known?.category ?? categoryOf(catalog, key),
      key,
      recentRank,
    });
  });
  return [...byKey.values()];
};

export const eligibleExercises = (
  entries: readonly SearchEntry[],
  excludedKeys: readonly ExerciseKey[],
): SearchEntry[] => {
  const excluded = new Set(excludedKeys.map(key => key.normalizedName));
  return entries.filter(entry => !excluded.has(entry.key.normalizedName));
};

const isRecent = (entry: SearchEntry): entry is SearchEntry & { recentRank: number } =>
  entry.recentRank !== undefined;

export const suggestExercises = (entries: readonly SearchEntry[]): SearchEntry[] => {
  const recent = entries
    .filter(isRecent)
    .toSorted((a, b) => a.recentRank - b.recentRank);
  return (recent.length ? recent : entries).slice(0, RECENT_LIMIT);
};

export const isKnownExercise = (
  keys: readonly ExerciseKey[],
  key: ExerciseKey,
): boolean => keys.some(known => known.normalizedName === key.normalizedName);

export const resolveExerciseKey = (
  catalog: readonly SearchEntry[],
  key: ExerciseKey,
): ExerciseKey =>
  catalog.find(entry => entry.key.normalizedName === key.normalizedName)?.key ?? key;
