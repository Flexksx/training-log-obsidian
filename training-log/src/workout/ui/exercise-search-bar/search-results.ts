import {
  ExerciseKey,
  isKnownExercise,
  type RankExerciseMatches,
  resolveExerciseKey,
  type SearchEntry,
  searchExercises,
} from "../../core/index.ts";

export type ExerciseSearchResults = {
  readonly results: readonly SearchEntry[];
  readonly typed: ExerciseKey | undefined;
  readonly newKey: ExerciseKey | undefined;
};

const canCreateExercise = (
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
