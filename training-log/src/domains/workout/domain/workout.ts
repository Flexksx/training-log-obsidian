import type { Duration } from "../../shared/duration.ts";
import type { IsoDate } from "../../shared/iso-date.ts";
import type { RepsCount } from "../../shared/reps-count.ts";
import type { Weight } from "../../shared/weight.ts";

export type WeightedSet = {
  readonly kind: "weight";
  readonly repCount: RepsCount;
  readonly weight: Weight;
};

export type BodyweightSet = {
  readonly kind: "bodyweight";
  readonly repCount: RepsCount;
};

export type TimedSet = {
  readonly kind: "timed";
  readonly duration: Duration;
};

export type ExerciseSet = WeightedSet | BodyweightSet | TimedSet;

export type ExerciseSetKind = ExerciseSet["kind"];

export type ExerciseLog = {
  readonly name: string;
  readonly sets: readonly ExerciseSet[];
};

export type WorkoutSession = {
  readonly kind: "workout";
  readonly date: IsoDate;
  readonly exercises: readonly ExerciseLog[];
};

export class ExerciseNotFoundError extends Error {
  constructor(exerciseName: string) {
    super(`No "${exerciseName}" exercise in this session`);
  }
}

export const startWorkoutSession = (date: IsoDate): WorkoutSession => ({
  kind: "workout",
  date,
  exercises: [],
});

export const logExercise = (
  session: WorkoutSession,
  exerciseName: string,
): WorkoutSession => ({
  ...session,
  exercises: [...session.exercises, { name: exerciseName, sets: [] }],
});

export const logSet = (
  session: WorkoutSession,
  exerciseName: string,
  set: ExerciseSet,
): WorkoutSession => {
  const index = session.exercises.findIndex(exercise => exercise.name === exerciseName);
  const exercise = session.exercises[index];
  if (exercise === undefined) {
    throw new ExerciseNotFoundError(exerciseName);
  }

  const updated = { ...exercise, sets: [...exercise.sets, set] };
  return {
    ...session,
    exercises: session.exercises.map((current, position) =>
      position === index ? updated : current,
    ),
  };
};
