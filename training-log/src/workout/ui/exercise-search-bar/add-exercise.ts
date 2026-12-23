import {
  isKnownExercise,
  resolveExerciseKey,
  type SearchEntry,
} from "../../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../../core/domain/exercise-key.ts";

export const canCreateExercise = (
  catalog: readonly SearchEntry[],
  takenKeys: readonly ExerciseKey[],
  typed: ExerciseKey,
): boolean =>
  !isKnownExercise([...catalog.map(entry => entry.key), ...takenKeys], typed);

export const exerciseToAdd = (
  results: readonly SearchEntry[],
  catalog: readonly SearchEntry[],
  typed: ExerciseKey,
): ExerciseKey => results[0]?.key ?? resolveExerciseKey(catalog, typed);
