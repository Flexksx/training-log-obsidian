import type { IsoDate } from "../../shared/iso-date.ts";
import type { WorkoutSession } from "../domain/workout.ts";

export type Workout = {
  readonly date: IsoDate;
  readonly notePath: string;
  readonly session: WorkoutSession;
};

export type WorkoutTotals = {
  readonly exerciseNames: string[];
  readonly setCount: number;
  readonly volumeKilograms: number;
};

export const recentExerciseNames = (
  workoutsNewestFirst: readonly Workout[],
): string[] => [
  ...new Set(
    workoutsNewestFirst.flatMap(workout =>
      workout.session.exercises.map(exercise => exercise.name),
    ),
  ),
];

export const sessionTotals = (session: WorkoutSession): WorkoutTotals => {
  const exercises = session.exercises.filter(exercise => exercise.sets.length > 0);
  const sets = exercises.flatMap(exercise => exercise.sets);
  return {
    exerciseNames: exercises.map(exercise => exercise.name),
    setCount: sets.length,
    volumeKilograms: sets.reduce(
      (total, set) =>
        total + (set.kind === "weight" ? set.repCount.value * set.weight.kilograms : 0),
      0,
    ),
  };
};
