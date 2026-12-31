import { type App, normalizePath, TFile } from "obsidian";
import { Duration } from "../../domains/shared/duration.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  frontmatterOf,
  MARKDOWN_EXTENSION,
  noteDate,
  notesIn,
} from "../../obsidian/vault-notes.ts";
import type { UpdateWorkoutSession } from "../core/application/ports.ts";
import type { WorkoutSession } from "../core/domain/workout.ts";
import { applySessionChange, parseNote, sessionOf } from "./markdown-session.ts";
import { isWorkoutNoteType, WORKOUT_NOTE_TYPE } from "./workout-note-type.ts";

export type WorkoutNote = {
  readonly date: IsoDate;
  readonly notePath: string;
  readonly session: WorkoutSession;
  readonly duration?: Duration;
};

const workoutNotesIn = (app: App, activityFolder: string): TFile[] =>
  notesIn(app, activityFolder).filter(file => {
    const frontmatter = frontmatterOf(app, file);
    const status = String(frontmatter.status ?? "")
      .trim()
      .toLowerCase();
    return isWorkoutNoteType(frontmatter.type) && status !== "skipped";
  });

export const ensureWorkoutNote = async (
  app: App,
  activityFolder: string,
  date: IsoDate,
): Promise<TFile> => {
  const path = normalizePath(
    `${activityFolder}/${date.value} Workout.${MARKDOWN_EXTENSION}`,
  );
  const existing = app.vault.getAbstractFileByPath(path);
  return existing instanceof TFile
    ? existing
    : app.vault.create(
        path,
        `---\ntype: ${WORKOUT_NOTE_TYPE}\ndate: ${date.value}\nstatus: done\nduration:\n---\n`,
      );
};

export const loadWorkoutsNewestFirst = async (
  app: App,
  activityFolder: string,
): Promise<WorkoutNote[]> => {
  const workouts = await Promise.all(
    workoutNotesIn(app, activityFolder).map(async file => {
      const date = noteDate(app, file);
      const frontmatter = frontmatterOf(app, file);
      const text = await app.vault.cachedRead(file);
      return {
        date,
        notePath: file.path,
        session: sessionOf(date, parseNote(text)),
        duration: Duration.parse(frontmatter.duration),
      };
    }),
  );
  return workouts.toSorted((a, b) => b.date.compare(a.date));
};

export const loadPreviousWorkoutSessions = async (
  app: App,
  activityFolder: string,
  note: TFile,
): Promise<WorkoutSession[]> => {
  const date = noteDate(app, note);
  const workouts = await loadWorkoutsNewestFirst(app, activityFolder);
  return workouts
    .filter(workout => workout.notePath !== note.path && !workout.date.isAfter(date))
    .map(workout => workout.session);
};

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
