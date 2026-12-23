import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import {
  eligibleExercises,
  type SearchEntry,
  suggestExercises,
} from "../domain/exercise-catalog.ts";
import type { ExerciseKey } from "../domain/exercise-key.ts";
import * as workout from "../domain/workout.ts";
import type {
  CreateWorkoutSession,
  FindWorkoutSessionByDate,
  RankExerciseMatches,
  SetTarget,
  UpdateWorkoutSession,
} from "./ports.ts";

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

export const startWorkoutSession = (
  date: IsoDate,
  createWorkoutSession: CreateWorkoutSession,
): Promise<workout.WorkoutSession> =>
  createWorkoutSession(workout.startWorkoutSession(date));

export const getWorkoutSession = (
  date: IsoDate,
  findWorkoutSessionByDate: FindWorkoutSessionByDate,
): Promise<workout.WorkoutSession | undefined> => findWorkoutSessionByDate(date);

export const logExercise = (
  key: ExerciseKey,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> => updateWorkoutSession({ kind: "exercise", key });

export const logSet = (
  key: ExerciseKey,
  set: workout.ExerciseSet,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> => updateWorkoutSession({ kind: "set", key, set });

export const replaceSet = (
  target: SetTarget,
  set: workout.ExerciseSet,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> =>
  updateWorkoutSession({ kind: "replace-set", target, set });

export const removeSet = (
  target: SetTarget,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> =>
  updateWorkoutSession({ kind: "remove-set", target });
