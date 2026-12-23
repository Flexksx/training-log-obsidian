import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { SearchEntry } from "../domain/exercise-catalog.ts";
import type { ExerciseKey } from "../domain/exercise-key.ts";
import type { ExerciseSet, WorkoutSession } from "../domain/workout.ts";

export type CreateWorkoutSession = (session: WorkoutSession) => Promise<WorkoutSession>;

export type SessionAddition =
  | { readonly kind: "exercise"; readonly key: ExerciseKey }
  | { readonly kind: "set"; readonly key: ExerciseKey; readonly set: ExerciseSet };

export type SetTarget = {
  readonly key: ExerciseKey;
  readonly index: number;
  readonly expectedSets: readonly ExerciseSet[];
};

export type SetChange =
  | {
      readonly kind: "replace-set";
      readonly target: SetTarget;
      readonly set: ExerciseSet;
    }
  | { readonly kind: "remove-set"; readonly target: SetTarget };

export type SessionChange = SessionAddition | SetChange;

export type UpdateWorkoutSession = (change: SessionChange) => Promise<WorkoutSession>;

export type FindWorkoutSessionByDate = (
  date: IsoDate,
) => Promise<WorkoutSession | undefined>;

export type RankExerciseMatches = (
  query: string,
  candidates: readonly SearchEntry[],
) => readonly SearchEntry[];
