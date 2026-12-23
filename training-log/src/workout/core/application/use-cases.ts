import {
  eligibleExercises,
  type SearchEntry,
  suggestExercises,
} from "../domain/exercise-catalog.ts";
import type { ExerciseKey } from "../domain/exercise-key.ts";
import type { ExerciseSet, WorkoutSession } from "../domain/workout.ts";
import type { RankExerciseMatches, SetTarget, UpdateWorkoutSession } from "./ports.ts";

const MAX_SEARCH_RESULTS = 12;

export const searchExercises = (
  catalog: readonly SearchEntry[],
  query: string,
  excludedKeys: readonly ExerciseKey[],
  rankMatches: RankExerciseMatches,
): SearchEntry[] => {
  const candidates = eligibleExercises(catalog, excludedKeys);
  const search = query.trim();
  return search
    ? rankMatches(search, candidates).slice(0, MAX_SEARCH_RESULTS)
    : suggestExercises(candidates);
};

export const logExercise = (
  key: ExerciseKey,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<WorkoutSession> => updateWorkoutSession({ kind: "exercise", key });

export const logSet = (
  key: ExerciseKey,
  set: ExerciseSet,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<WorkoutSession> => updateWorkoutSession({ kind: "set", key, set });

export const replaceSet = (
  target: SetTarget,
  set: ExerciseSet,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<WorkoutSession> =>
  updateWorkoutSession({ kind: "replace-set", target, set });

export const removeSet = (
  target: SetTarget,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<WorkoutSession> => updateWorkoutSession({ kind: "remove-set", target });
