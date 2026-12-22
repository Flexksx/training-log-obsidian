import type { ExerciseLog, ExerciseSet, WorkoutSession } from "./model.ts";

export type ExerciseNotFound = {
  readonly status: "exercise-not-found";
  readonly exerciseName: string;
};

export type SetNotFound = {
  readonly status: "set-not-found";
  readonly exerciseName: string;
  readonly setIndex: number;
};

export type WorkoutUpdated = {
  readonly status: "success";
  readonly session: WorkoutSession;
};

export type WorkoutUpdateResult = WorkoutUpdated | ExerciseNotFound | SetNotFound;

const findExercise = (
  session: WorkoutSession,
  exerciseName: string,
): ExerciseLog | ExerciseNotFound =>
  session.exercises.find(exercise => exercise.name === exerciseName) ?? {
    status: "exercise-not-found",
    exerciseName,
  };

const findSet = (exercise: ExerciseLog, setIndex: number): ExerciseSet | SetNotFound =>
  exercise.sets[setIndex] ?? {
    status: "set-not-found",
    exerciseName: exercise.name,
    setIndex,
  };

const changeExercise = (
  session: WorkoutSession,
  exerciseName: string,
  change: (exercise: ExerciseLog) => ExerciseLog,
): WorkoutSession => {
  const index = session.exercises.findIndex(exercise => exercise.name === exerciseName);
  return {
    ...session,
    exercises: session.exercises.map((exercise, position) =>
      position === index ? change(exercise) : exercise,
    ),
  };
};

export const findSetInSession = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
): ExerciseSet | ExerciseNotFound | SetNotFound => {
  const exercise = findExercise(session, exerciseName);
  if ("status" in exercise) {
    return exercise;
  }
  return findSet(exercise, setIndex);
};

const changeSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
  change: (sets: readonly ExerciseSet[]) => readonly ExerciseSet[],
): WorkoutUpdateResult => {
  const set = findSetInSession(session, exerciseName, setIndex);
  if ("status" in set) {
    return set;
  }
  return {
    status: "success",
    session: changeExercise(session, exerciseName, exercise => ({
      ...exercise,
      sets: change(exercise.sets),
    })),
  };
};

export const logExercise = (
  session: WorkoutSession,
  exerciseName: string,
): WorkoutUpdateResult => ({
  status: "success",
  session: {
    ...session,
    exercises: [...session.exercises, { name: exerciseName, sets: [] }],
  },
});

export const logSet = (
  session: WorkoutSession,
  exerciseName: string,
  set: ExerciseSet,
): WorkoutUpdateResult => {
  const exercise = findExercise(session, exerciseName);
  if ("status" in exercise) {
    return exercise;
  }
  return {
    status: "success",
    session: changeExercise(session, exerciseName, found => ({
      ...found,
      sets: [...found.sets, set],
    })),
  };
};

export const editSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
  set: ExerciseSet,
): WorkoutUpdateResult =>
  changeSet(session, exerciseName, setIndex, sets =>
    sets.map((current, position) => (position === setIndex ? set : current)),
  );

export const removeSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
): WorkoutUpdateResult =>
  changeSet(session, exerciseName, setIndex, sets =>
    sets.filter((_, position) => position !== setIndex),
  );
