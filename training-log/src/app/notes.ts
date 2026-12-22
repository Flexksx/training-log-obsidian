import {
  type App,
  type FrontMatterCache,
  normalizePath,
  TFile,
  TFolder,
  Vault,
} from "obsidian";
import {
  type Activity,
  activityOfName,
  activityOfNoteType,
  GYM,
} from "../domains/activity/activities.ts";
import { Duration } from "../domains/activity/duration.ts";
import { type IsoDate, isoDateOf } from "../domains/activity/iso-date.ts";
import { Kilocalories } from "../domains/activity/kilocalories.ts";
import {
  type FieldType,
  parseFields,
  parseWeekdays,
  SCHEDULE_NOTE_TYPE,
  Schedule,
  ScheduleEntry,
} from "../domains/activity/schedule.ts";
import {
  parseSessionStatus,
  type SessionStatus,
  type Skip,
  Visit,
} from "../domains/activity/visit.ts";
import {
  appendExercise,
  appendSet,
  deleteSet,
  parseSession,
} from "../domains/workout/adapter/markdown-session.ts";
import type { Workout } from "../domains/workout/application/workout.ts";
import type { WorkoutLogPort } from "../domains/workout/application/workout-log-port.ts";

const MARKDOWN_EXTENSION = "md";
const FRONTMATTER_FENCE = "---";
const CODE_FENCE = "```";

export const WORKOUT_LOGGER_BLOCK = "workout-logger";

export class ActivityFolderNotFoundError extends Error {
  constructor(folderPath: string) {
    super(
      `The activity folder "${folderPath}" does not exist. Change it in the Training Log settings.`,
    );
  }
}

export class NoteDateError extends Error {
  constructor(notePath: string) {
    super(
      `${notePath} has no "date" property and its name does not start with YYYY-MM-DD`,
    );
  }
}

const frontmatterOf = (app: App, file: TFile): FrontMatterCache =>
  app.metadataCache.getFileCache(file)?.frontmatter ?? {};

const isSkipped = (frontmatter: FrontMatterCache): boolean =>
  parseSessionStatus(frontmatter.status) === "skipped";

const notesIn = (app: App, folderPath: string): TFile[] => {
  const folder = app.vault.getAbstractFileByPath(normalizePath(folderPath));
  if (!(folder instanceof TFolder)) {
    throw new ActivityFolderNotFoundError(folderPath);
  }
  const notes: TFile[] = [];
  Vault.recurseChildren(folder, file => {
    if (file instanceof TFile && file.extension === MARKDOWN_EXTENSION) {
      notes.push(file);
    }
  });
  return notes;
};

export const noteDate = (app: App, file: TFile): IsoDate => {
  const date = isoDateOf(frontmatterOf(app, file).date, file.basename);
  if (!date) {
    throw new NoteDateError(file.path);
  }
  return date;
};

export type ActivityLog = { visits: Visit[]; skips: Skip[] };

export const loadActivityLog = (app: App, activityFolder: string): ActivityLog => {
  const log: ActivityLog = { visits: [], skips: [] };
  for (const file of notesIn(app, activityFolder)) {
    const frontmatter = frontmatterOf(app, file);
    const activity = activityOfNoteType(frontmatter.type);
    if (!activity) {
      continue;
    }
    const day = { date: noteDate(app, file), activity, notePath: file.path };
    if (isSkipped(frontmatter)) {
      log.skips.push(day);
      continue;
    }
    log.visits.push(
      Visit.of({
        ...day,
        duration: Duration.parse(frontmatter.duration),
        kilocalories: Kilocalories.parse(frontmatter.kcal),
      }),
    );
  }
  return log;
};

export const loadSchedule = (app: App, activityFolder: string): Schedule =>
  Schedule.of(
    notesIn(app, activityFolder).flatMap(file => {
      const frontmatter = frontmatterOf(app, file);
      if (frontmatter.type !== SCHEDULE_NOTE_TYPE) {
        return [];
      }
      const activity = activityOfName(frontmatter.activity);
      if (!activity) {
        return [];
      }
      const entry = ScheduleEntry.of(
        activity,
        parseWeekdays(frontmatter.weekdays),
        parseFields(frontmatter.fields),
      );
      return entry ? [entry] : [];
    }),
  );

export const loadWorkoutsNewestFirst = async (
  app: App,
  activityFolder: string,
): Promise<Workout[]> => {
  const workoutFiles = notesIn(app, activityFolder).filter(file => {
    const frontmatter = frontmatterOf(app, file);
    return frontmatter.type === GYM.noteType && !isSkipped(frontmatter);
  });
  const workouts = await Promise.all(
    workoutFiles.map(async file => ({
      date: noteDate(app, file),
      notePath: file.path,
      session: parseSession(await app.vault.cachedRead(file)),
    })),
  );
  return workouts.toSorted((a, b) => b.date.localeCompare(a.date));
};

const activityNoteText = (
  activity: Activity,
  date: IsoDate,
  fields: readonly FieldType[],
  status: SessionStatus,
): string =>
  [
    FRONTMATTER_FENCE,
    `type: ${activity.noteType}`,
    `date: ${date}`,
    `status: ${status}`,
    ...fields.map(field => `${field}:`),
    FRONTMATTER_FENCE,
    ...(activity.key === GYM.key
      ? [`${CODE_FENCE}${WORKOUT_LOGGER_BLOCK}`, CODE_FENCE]
      : []),
    "",
  ].join("\n");

export class NoteNotFoundError extends Error {
  constructor(notePath: string) {
    super(`${notePath} is not a note in this vault`);
  }
}

export const ensureActivityNote = async (
  app: App,
  activityFolder: string,
  date: IsoDate,
  activity: Activity,
  fields: readonly FieldType[],
  status: SessionStatus,
): Promise<TFile> => {
  const notePath = normalizePath(
    `${activityFolder}/${date} ${activity.noteTitle}.${MARKDOWN_EXTENSION}`,
  );
  const existing = app.vault.getAbstractFileByPath(notePath);
  return existing instanceof TFile
    ? existing
    : app.vault.create(notePath, activityNoteText(activity, date, fields, status));
};

export const setNoteStatus = async (
  app: App,
  notePath: string,
  status: SessionStatus,
): Promise<void> => {
  const note = app.vault.getAbstractFileByPath(notePath);
  if (!(note instanceof TFile)) {
    throw new NoteNotFoundError(notePath);
  }
  await app.fileManager.processFrontMatter(note, frontmatter => {
    frontmatter.status = status;
  });
};

export const workoutNote = (app: App, file: TFile): WorkoutLogPort => ({
  addExercise: async exerciseName => {
    await app.vault.process(file, text => {
      parseSession(text).addExercise(exerciseName);
      return appendExercise(text, exerciseName);
    });
  },
  addSet: async (exerciseName, set) => {
    await app.vault.process(file, text => {
      parseSession(text).addSet(exerciseName, set);
      return appendSet(text, exerciseName, set);
    });
  },
  deleteSet: async (exerciseName, setIndex) => {
    await app.vault.process(file, text => {
      parseSession(text).removeSet(exerciseName, setIndex);
      return deleteSet(text, exerciseName, setIndex);
    });
  },
});
