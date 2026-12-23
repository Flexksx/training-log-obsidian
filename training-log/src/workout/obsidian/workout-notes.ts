import type { App, TFile } from "obsidian";
import { GYM } from "../../domains/activity/activities.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  frontmatterOf,
  isSkipped,
  noteDate,
  notesIn,
} from "../../obsidian/vault-notes.ts";
import type {
  FindWorkoutSessionByDate,
  UpdateWorkoutSession,
} from "../core/application/ports.ts";
import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { WorkoutSession } from "../core/domain/workout.ts";
import { applySessionChange, parseNote, sessionOf } from "./markdown-session.ts";

export type WorkoutNote = {
  readonly date: IsoDate;
  readonly notePath: string;
  readonly session: WorkoutSession;
};

export const WORKOUT_LOGGER_BLOCK = "workout-logger";

const workoutNotesIn = (app: App, activityFolder: string): TFile[] =>
  notesIn(app, activityFolder).filter(file => {
    const frontmatter = frontmatterOf(app, file);
    return frontmatter.type === GYM.noteType && !isSkipped(frontmatter);
  });

export const loadWorkoutsNewestFirst = async (
  app: App,
  activityFolder: string,
): Promise<WorkoutNote[]> => {
  const workouts = await Promise.all(
    workoutNotesIn(app, activityFolder).map(async file => {
      const date = noteDate(app, file);
      const text = await app.vault.cachedRead(file);
      return {
        date,
        notePath: file.path,
        session: sessionOf(date, parseNote(text)),
      };
    }),
  );
  return workouts.toSorted((a, b) => b.date.compare(a.date));
};

export const loadRecentExerciseKeys = async (
  app: App,
  activityFolder: string,
  note: TFile,
): Promise<ExerciseKey[]> =>
  (await loadWorkoutsNewestFirst(app, activityFolder))
    .filter(workout => workout.notePath !== note.path)
    .flatMap(workout => workout.session.exercises.map(exercise => exercise.key));

export const readWorkoutSession = async (
  app: App,
  file: TFile,
  date = noteDate(app, file),
): Promise<WorkoutSession> => sessionOf(date, parseNote(await app.vault.read(file)));

export const watchWorkoutNote = (
  app: App,
  file: TFile,
  onChange: () => void,
): (() => void) => {
  const reference = app.vault.on("modify", changed => {
    if (changed === file) {
      onChange();
    }
  });
  return () => app.vault.offref(reference);
};

export const findWorkoutSessionByDate =
  (app: App, activityFolder: string): FindWorkoutSessionByDate =>
  async date => {
    const file = workoutNotesIn(app, activityFolder).find(candidate =>
      noteDate(app, candidate).equals(date),
    );
    if (file === undefined) {
      return undefined;
    }
    return sessionOf(date, parseNote(await app.vault.cachedRead(file)));
  };

export const updateWorkoutSession =
  (app: App, file: TFile): UpdateWorkoutSession =>
  async change => {
    const date = noteDate(app, file);
    const text = await app.vault.process(file, current => {
      const result = applySessionChange(current, change);
      switch (result.status) {
        case "exercise-not-found":
          throw new Error(`No "${result.key.name}" exercise in this session`);
        case "stale-set-target":
          throw new Error(
            `Could not match the original sets for "${result.key.name}". Check the workout note before trying again.`,
          );
        case "success":
          return result.text;
      }
    });
    return sessionOf(date, parseNote(text));
  };
