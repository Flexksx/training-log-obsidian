import type { ExerciseKey } from "./exercise-key.ts";
import type { ExerciseSet, WorkoutSession } from "./workout.ts";

export const setsFromLastExerciseLog = (
  key: ExerciseKey,
  workoutsNewestFirst: readonly WorkoutSession[],
): readonly ExerciseSet[] => {
  const exerciseName = key.normalizedName;
  for (const workout of workoutsNewestFirst) {
    const exercise = workout.exercises.find(
      exercise =>
        exercise.key.normalizedName === exerciseName && exercise.sets.length > 0,
    );
    if (exercise !== undefined) {
      return exercise.sets;
    }
  }
  return [];
};
