import { type App, normalizePath, TFile } from "obsidian";
import {
  type Activity,
  activityOfName,
  activityOfNoteType,
  GYM,
} from "../domains/activity/activities.ts";
import { Kilocalories } from "../domains/activity/kilocalories.ts";
import {
  type FieldType,
  parseFields,
  parseWeekdays,
  SCHEDULE_NOTE_TYPE,
  Schedule,
  ScheduleEntry,
} from "../domains/activity/schedule.ts";
import { type SessionStatus, type Skip, Visit } from "../domains/activity/visit.ts";
import { Duration } from "../domains/shared/duration.ts";
import type { IsoDate } from "../domains/shared/iso-date.ts";
import {
  frontmatterOf,
  isSkipped,
  MARKDOWN_EXTENSION,
  noteDate,
  notesIn,
} from "../obsidian/vault-notes.ts";
import type { CreateWorkoutSession } from "../workout/core/application/ports.ts";
import { readWorkoutSession, WORKOUT_LOGGER_BLOCK } from "../workout/obsidian/index.ts";

const FRONTMATTER_FENCE = "---";
const CODE_FENCE = "```";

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

const activityNoteText = (
  activity: Activity,
  date: IsoDate,
  fields: readonly FieldType[],
  status: SessionStatus,
): string =>
  [
    FRONTMATTER_FENCE,
    `type: ${activity.noteType}`,
    `date: ${date.value}`,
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
    `${activityFolder}/${date.value} ${activity.noteTitle}.${MARKDOWN_EXTENSION}`,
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

const WORKOUT_NOTE_FIELDS: readonly FieldType[] = ["duration", "kcal"];

export const createWorkoutSession =
  (app: App, activityFolder: string): CreateWorkoutSession =>
  async session => {
    const note = await ensureActivityNote(
      app,
      activityFolder,
      session.date,
      GYM,
      WORKOUT_NOTE_FIELDS,
      "done",
    );
    return readWorkoutSession(app, note, session.date);
  };
