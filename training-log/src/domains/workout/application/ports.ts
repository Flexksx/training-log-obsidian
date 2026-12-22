import type { IsoDate } from "../../shared/iso-date.ts";
import type { ExerciseSet, WorkoutSession } from "../domain/workout.ts";

export type CreateWorkoutSession = (session: WorkoutSession) => Promise<WorkoutSession>;

export type SessionAddition =
  | { readonly kind: "exercise"; readonly exerciseName: string }
  | { readonly kind: "set"; readonly exerciseName: string; readonly set: ExerciseSet };

export type UpdateWorkoutSession = (
  addition: SessionAddition,
) => Promise<WorkoutSession>;

export type FindWorkoutSessionByDate = (
  date: IsoDate,
) => Promise<WorkoutSession | undefined>;
