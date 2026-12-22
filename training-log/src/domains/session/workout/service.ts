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

export type SetFound = {
  readonly status: "found";
  readonly set: ExerciseSet;
};

export type WorkoutUpdateResult = WorkoutUpdated | ExerciseNotFound | SetNotFound;

export type SetLookupResult = SetFound | ExerciseNotFound | SetNotFound;

const updateExercise = (
  session: WorkoutSession,
  exerciseName: string,
  update: (exercise: ExerciseLog) => ExerciseLog,
): WorkoutUpdated | ExerciseNotFound => {
  const index = session.exercises.findIndex(exercise => exercise.name === exerciseName);
  const exercise = session.exercises[index];
  if (exercise === undefined) {
    return { status: "exercise-not-found", exerciseName };
  }

  const updated = update(exercise);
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

const updateSets = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
  update: (sets: readonly ExerciseSet[]) => readonly ExerciseSet[],
): WorkoutUpdateResult => {
  const exerciseIndex = session.exercises.findIndex(
    exercise => exercise.name === exerciseName,
  );
  const exercise = session.exercises[exerciseIndex];
  if (exercise === undefined) {
    return { status: "exercise-not-found", exerciseName };
  }
  if (exercise.sets[setIndex] === undefined) {
    return { status: "set-not-found", exerciseName, setIndex };
  }

  const updated = { ...exercise, sets: update(exercise.sets) };
  return {
    status: "success",
    session: {
      ...session,
      exercises: session.exercises.map((current, position) =>
        position === exerciseIndex ? updated : current,
      ),
    },
  };
};

export const findSetInSession = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
): SetLookupResult => {
  const exercise = session.exercises.find(item => item.name === exerciseName);
  if (exercise === undefined) {
    return { status: "exercise-not-found", exerciseName };
  }

  const set = exercise.sets[setIndex];
  if (set === undefined) {
    return { status: "set-not-found", exerciseName, setIndex };
  }

  return { status: "found", set };
};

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
): WorkoutUpdated | ExerciseNotFound =>
  updateExercise(session, exerciseName, exercise => ({
    ...exercise,
    sets: [...exercise.sets, set],
  }));

export const editSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
  set: ExerciseSet,
): WorkoutUpdateResult =>
  updateSets(session, exerciseName, setIndex, sets =>
    sets.map((current, position) => (position === setIndex ? set : current)),
  );

export const removeSet = (
  session: WorkoutSession,
  exerciseName: string,
  setIndex: number,
): WorkoutUpdateResult =>
  updateSets(session, exerciseName, setIndex, sets =>
    sets.filter((_, position) => position !== setIndex),
  );
