import type { ExerciseLog, ExerciseSet, WorkoutSession } from "./model.ts";

export type ExerciseNotFound = {
  readonly kind: "exercise-not-found";
  readonly exerciseName: string;
};

export type SetNotFound = {
  readonly kind: "set-not-found";
  readonly exerciseName: string;
  readonly setIndex: number;
};

export type WorkoutUpdated = {
  readonly kind: "success";
  readonly session: WorkoutSession;
};

export type WorkoutUpdateResult = WorkoutUpdated | ExerciseNotFound | SetNotFound;

const getExercise = (
  session: WorkoutSession,
  exerciseName: string,
): ExerciseLog | ExerciseNotFound =>
  session.exercises.find(exercise => exercise.name === exerciseName) ?? {
    kind: "exercise-not-found",
    exerciseName,
  };

const replaceExercise = (
  session: WorkoutSession,
  changed: ExerciseLog,
): WorkoutSession => ({
  ...session,
  exercises: session.exercises.map(exercise =>
    exercise.name === changed.name ? changed : exercise,
  ),
});

export const logExercise = (
  session: WorkoutSession,
  exerciseName: string,
): WorkoutUpdateResult =>
  session.exercises.some(exercise => exercise.name === exerciseName)
    ? { kind: "success", session }
    : {
        kind: "success",
        session: {
          ...session,
          exercises: [...session.exercises, { name: exerciseName, sets: [] }],
        },
      };

export const logSet = (
  session: WorkoutSession,
  exerciseName: string,
  set: ExerciseSet,
): WorkoutUpdateResult => {
  const exercise = getExercise(session, exerciseName);
  if ("kind" in exercise) {
    return exercise;
  }
  return {
    kind: "success",
    session: replaceExercise(session, {
      ...exercise,
      sets: [...exercise.sets, set],
    }),
  };
};

export const removeSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
): WorkoutUpdateResult => {
  const exercise = getExercise(session, exerciseName);
  if ("kind" in exercise) {
    return exercise;
  }
  if (!exercise.sets[setIndex]) {
    return { kind: "set-not-found", exerciseName, setIndex };
  }
  return {
    kind: "success",
    session: replaceExercise(session, {
      ...exercise,
      sets: exercise.sets.filter((_, position) => position !== setIndex),
    }),
  };
};
