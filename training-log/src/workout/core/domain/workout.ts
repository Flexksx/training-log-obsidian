import type { Duration } from "../../../domains/shared/duration.ts";
import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { RepsCount } from "../../../domains/shared/reps-count.ts";
import type { Weight } from "../../../domains/shared/weight.ts";
import type { ExerciseKey } from "./exercise-key.ts";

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
  readonly key: ExerciseKey;
  readonly sets: readonly ExerciseSet[];
};

export type WorkoutSession = {
  readonly kind: "workout";
  readonly date: IsoDate;
  readonly exercises: readonly ExerciseLog[];
};

export type ExerciseNotFound = {
  readonly status: "exercise-not-found";
  readonly key: ExerciseKey;
};

export type WorkoutUpdated = {
  readonly status: "success";
  readonly session: WorkoutSession;
};

export const startWorkoutSession = (date: IsoDate): WorkoutSession => ({
  kind: "workout",
  date,
  exercises: [],
});

export const logExercise = (
  session: WorkoutSession,
  key: ExerciseKey,
): WorkoutSession => ({
  ...session,
  exercises: [...session.exercises, { key, sets: [] }],
});

export const logSet = (
  session: WorkoutSession,
  key: ExerciseKey,
  set: ExerciseSet,
): WorkoutUpdated | ExerciseNotFound => {
  const index = session.exercises.findIndex(exercise => exercise.key.name === key.name);
  const exercise = session.exercises[index];
  if (exercise === undefined) {
    return { status: "exercise-not-found", key };
  }

  const updated = { ...exercise, sets: [...exercise.sets, set] };
  return {
    status: "success",
    session: {
      ...session,
      exercises: session.exercises.map((current, position) =>
        position === index ? updated : current,
      ),
    },
  };
};
