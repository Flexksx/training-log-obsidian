import type { RankExerciseMatches } from "../../core/application/ports.ts";
import { searchExercises } from "../../core/application/use-cases.ts";
import {
  isKnownExercise,
  resolveExerciseKey,
  type SearchEntry,
} from "../../core/domain/exercise-catalog.ts";
import { ExerciseKey } from "../../core/domain/exercise-key.ts";

export type ExerciseSearchResults = {
  readonly results: readonly SearchEntry[];
  readonly typed: ExerciseKey | undefined;
  readonly newKey: ExerciseKey | undefined;
};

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

export const searchResultsOf = (
  catalog: readonly SearchEntry[],
  takenKeys: readonly ExerciseKey[],
  query: string,
  rankMatches: RankExerciseMatches,
): ExerciseSearchResults => {
  const results = searchExercises(catalog, query, takenKeys, rankMatches);
  const typed = ExerciseKey.parse(query);
  return {
    results,
    typed,
    newKey:
      typed !== undefined && canCreateExercise(catalog, takenKeys, typed)
        ? typed
        : undefined,
  };
};
