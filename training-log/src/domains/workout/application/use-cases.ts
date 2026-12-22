import type { IsoDate } from "../../shared/iso-date.ts";
import * as workout from "../domain/workout.ts";
import type {
  CreateWorkoutSession,
  FindWorkoutSessionByDate,
  UpdateWorkoutSession,
} from "./ports.ts";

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
  exerciseName: string,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> =>
  updateWorkoutSession({ kind: "exercise", exerciseName });

export const logSet = (
  exerciseName: string,
  set: workout.ExerciseSet,
  updateWorkoutSession: UpdateWorkoutSession,
): Promise<workout.WorkoutSession> =>
  updateWorkoutSession({ kind: "set", exerciseName, set });
